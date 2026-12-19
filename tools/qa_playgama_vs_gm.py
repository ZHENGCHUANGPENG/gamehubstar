#!/usr/bin/env python3
"""Playgama20 vs GM20 进游时序拆分 QA（GitHub Actions 美国节点版，2026-12-19）。

与本地版 playgama_vs_gm_qa.py 同口径（移动模拟 390x844、player-v2 同款
9-token sandbox iframe、每款只正常加载 1 次），区别：
  - 无出站代理、无本地依赖（frame_stats 内联，只需 playwright + Pillow）；
  - 默认不限速（美国节点真实网络）；--throttle fast4g 可复刻本地 Fast4G；
  - 拆 T1/T2/T3，并自动点 Let's Play/Play 与广告 SKIP/关闭按钮，
    绝不点击广告本体（只点文案精确匹配的按钮元素）。
  - Playgama CLID 只从环境变量 PLAYGAMA_CLID 读（GitHub secret 注入），
    targets 里是 {CLID} 占位符；缺 CLID 时 Playgama 20 款标 no_clid 跳过，
    GM 照常跑。CLID 不写入结果/日志/截图文件名。

时序定义（秒，相对导航开始 t0，1s 轮询粒度）：
  t_tap      点中 Let's Play/Play/Start 的时刻（无按钮自启动则为 null，
             此时以 t0 为 T1 起点并在 note 标注 auto_start）
  t_ad_start 首次侦测到前贴片广告（广告文案/倒计时/SKIP 按钮出现）
  t_ad_end   广告消失（连续 2 次轮询无广告文案）或点中 SKIP/关闭后消失
  t_playable 广告结束后（无广告则 tap 后）连续 2 帧有内容画面
  T1 = t_ad_start - t_tap        点 Play 到广告开始（无广告：T1=t_playable-t_tap）
  T2 = t_ad_end   - t_ad_start   广告时长（无广告：0，ad_seen=false）
  T3 = t_playable - t_ad_end     广告结束到可玩（无广告：0）
  total = t_playable - t0
判定可玩仍是"有内容帧"脚本口径，真进菜单与否以 artifact 截图人工复核为准。

用法: python3 qa_playgama_vs_gm.py tools/qa_targets.json qa-out
      [--workers 4] [--throttle none|fast4g] [--window 90]
产出: <out>/results.json、<out>/summary.md、<out>/shots/{source}-{id}-*.png
"""
import argparse, asyncio, io, json, os, re, statistics, sys, time

SANDBOX = ("allow-scripts allow-same-origin allow-forms allow-popups "
           "allow-popups-to-escape-sandbox allow-pointer-lock allow-modals "
           "allow-orientation-lock allow-presentation")
ALLOW = "autoplay; fullscreen; accelerometer; gyroscope; gamepad; clipboard-write; web-share"
UA = ("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) "
      "AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 "
      "Mobile/15E148 Safari/604.1")
AD_RE = re.compile(r"(skip ad|skip in|ad ends|your ad|advertisement|close ad|"
                   r"ad will end|reward in \d)", re.I)
ERROR_RE = re.compile(
    r"(webgl.{0,30}(not supported|context lost|failed)|context lost|"
    r"failed to load|loading failed|an error occurred|error loading|"
    r"your browser (does not|doesn't) support|unsupported browser|"
    r"404 not found|game not found)", re.I)
PLAY_JS = """() => {
  const re=/^\\s*(let's play!?|play|start|play now|start game|tap to start|click to start|begin|go)\\s*$/i;
  const el=[...document.querySelectorAll('button,a,div,span,[role=button]')]
    .find(e=>re.test((e.innerText||'').trim()) && e.offsetParent!==null);
  if(el){el.click(); return el.innerText.trim();}
  return null;}"""
# 只点 SKIP/关闭按钮本身，文案须精确匹配，绝不点广告画面/链接
SKIP_JS = """() => {
  const re=/^\\s*(skip ad|skip|close ad|close|✕|×|x)\\s*$/i;
  const el=[...document.querySelectorAll('button,a,div,span,[role=button]')]
    .find(e=>re.test((e.innerText||'').trim()) && e.offsetParent!==null);
  if(el){el.click(); return el.innerText.trim();}
  return null;}"""
TEXT_JS = "()=>document.body?document.body.innerText.slice(0,3000):''"


def frame_stats(png_bytes):
    """与本地 blackscreen_check.frame_stats 同判据（内联，免本地依赖）。"""
    from PIL import Image
    img = Image.open(io.BytesIO(png_bytes)).convert("RGB")
    small = img.resize((160, 160))
    px = list(small.getdata())
    n = len(px)
    means = [sum(c[i] for c in px) / n for i in range(3)]
    var = sum(sum((c[i] - means[i]) ** 2 for c in px) / n for i in range(3)) / 3
    std = var ** 0.5
    black = sum(1 for c in px if max(c) < 10) / n * 100
    white = sum(1 for c in px if min(c) > 245) / n * 100
    buckets = {}
    for c in px:
        k = (c[0] // 16, c[1] // 16, c[2] // 16)
        buckets[k] = buckets.get(k, 0) + 1
    top = max(buckets.values()) / n * 100
    return {"std": round(std, 2), "no_content": bool(
        std < 5 and (black > 95 or white > 95 or top > 95))}


async def eval_frames(page, js):
    """在所有 frame 里执行 js，返回第一个非空结果。"""
    for fr in page.frames:
        try:
            r = await fr.evaluate(js)
            if r:
                return r
        except Exception:
            continue
    return None


async def ad_visible(page):
    for fr in page.frames:
        try:
            if AD_RE.search(await fr.evaluate(TEXT_JS) or ""):
                return True
        except Exception:
            continue
    return False


async def check_one(browser, game, sem, args, shots_dir):
    async with sem:
        res = {"source": game["source"], "id": game["id"], "title": game["title"],
               "status": "network_error", "tap": None, "ad_seen": False,
               "skipped": False, "t_tap": None, "t_ad_start": None,
               "t_ad_end": None, "t_playable": None,
               "T1_play_to_ad_s": None, "T2_ad_duration_s": None,
               "T3_adend_to_playable_s": None, "total_s": None,
               "initial_mb": None, "bad_responses": [], "error_text": None,
               "note": ""}
        url = game["url"]
        if "{CLID}" in url:
            clid = os.environ.get("PLAYGAMA_CLID", "").strip()
            if not clid:
                res["status"] = "no_clid"
                res["note"] = "PLAYGAMA_CLID env missing (set GitHub secret)"
                print(json.dumps(res, ensure_ascii=False), flush=True)
                return res
            url = url.replace("{CLID}", clid)
        ctx = await browser.new_context(
            viewport={"width": 390, "height": 844}, is_mobile=True,
            has_touch=True, user_agent=UA, ignore_https_errors=True)
        page = await ctx.new_page()
        if args.throttle == "fast4g":
            cdp = await ctx.new_cdp_session(page)
            await cdp.send("Network.enable")
            await cdp.send("Network.emulateNetworkConditions",
                           {"offline": False, "latency": 150,
                            "downloadThroughput": 1.6 * 1024 * 1024 / 8,
                            "uploadThroughput": 750 * 1024 / 8})
        total_bytes = [0]

        async def count_body(resp):
            try:
                total_bytes[0] += len(await resp.body())
            except Exception:
                try:
                    total_bytes[0] += int(resp.headers.get("content-length", 0))
                except Exception:
                    pass

        def on_resp(r):
            if r.status >= 400 and re.search(r"\.(js|wasm|data|unityweb)(\?|$)", r.url):
                res["bad_responses"].append(r.status)

        page.on("response", lambda r: asyncio.ensure_future(count_body(r)))
        page.on("response", on_resp)
        html = (f'<meta name=viewport content="width=device-width,initial-scale=1">'
                f'<body style="margin:0"><iframe src="{url}" sandbox="{SANDBOX}" '
                f'allow="{ALLOW}" referrerpolicy="strict-origin-when-cross-origin" '
                f'style="width:390px;height:844px;border:0"></iframe>')

        async def shot(tag):
            try:
                await page.screenshot(
                    path=os.path.join(shots_dir, f"{game['source']}-{game['id']}-{tag}.png"),
                    timeout=8000)
            except Exception:
                pass

        try:
            t0 = time.monotonic()
            await page.route("https://qa.gamehubstar.local/",
                             lambda r: r.fulfill(content_type="text/html", body=html))
            await page.goto("https://qa.gamehubstar.local/",
                            wait_until="domcontentloaded", timeout=30000)
            content_streak = 0
            ad_gone_streak = 0
            mb_at_playable = None
            while time.monotonic() - t0 < args.window:
                await page.wait_for_timeout(1000)
                el = round(time.monotonic() - t0, 1)
                # 1) 点 Play（4s 后开始尝试，30s 仍无按钮判自启动）
                if res["t_tap"] is None and el >= 4:
                    t = await eval_frames(page, PLAY_JS)
                    if t:
                        res["tap"], res["t_tap"] = f"tapped:{t[:20]}", el
                        await shot("tap")
                    elif el >= 30:
                        res["tap"], res["t_tap"] = "no_tap", 0.0
                        res["note"] = "auto_start(no Play button in 30s)"
                # 2) 广告侦测 / SKIP
                if res["t_tap"] is not None and res["t_ad_end"] is None:
                    seen = await ad_visible(page)
                    if seen and res["t_ad_start"] is None:
                        res["ad_seen"], res["t_ad_start"] = True, el
                        await shot("adstart")
                    if res["t_ad_start"] is not None:
                        if seen:
                            ad_gone_streak = 0
                            if not res["skipped"]:
                                s = await eval_frames(page, SKIP_JS)
                                if s:
                                    res["skipped"] = True
                        else:
                            ad_gone_streak += 1
                            if ad_gone_streak >= 2:
                                res["t_ad_end"] = el
                                await shot("adend")
                # 3) 可玩判定：tap 后、且不在广告中，连续 2 帧有内容
                in_ad = res["t_ad_start"] is not None and res["t_ad_end"] is None
                if res["t_tap"] is not None and not in_ad and el >= 6:
                    try:
                        st = frame_stats(await page.screenshot(timeout=8000))
                    except Exception:
                        st = {"no_content": True}
                    if not st["no_content"]:
                        content_streak += 1
                        if content_streak == 1:
                            res["t_playable"] = el
                            mb_at_playable = round(total_bytes[0] / 1048576, 2)
                        else:
                            break
                    else:
                        content_streak = 0
                        res["t_playable"] = None
            await shot("final")
            texts = []
            for fr in page.frames:
                try:
                    texts.append(await fr.evaluate(TEXT_JS))
                except Exception:
                    pass
            m = ERROR_RE.search("\n".join(texts))
            if m:
                res["error_text"] = m.group(0)[:100]
            res["initial_mb"] = (mb_at_playable if mb_at_playable is not None
                                 else round(total_bytes[0] / 1048576, 2))
            if res["t_playable"] is not None and not res["bad_responses"] \
                    and not res["error_text"]:
                res["status"] = "ok"
            elif res["t_playable"] is not None:
                res["status"] = "content_with_errors"
            elif res["t_ad_start"] is not None and res["t_ad_end"] is None:
                res["status"] = "stuck_in_ad"
            else:
                res["status"] = "no_content"
            # T1/T2/T3 拆分
            if res["t_tap"] is not None:
                if res["t_ad_start"] is not None:
                    res["T1_play_to_ad_s"] = round(res["t_ad_start"] - res["t_tap"], 1)
                    if res["t_ad_end"] is not None:
                        res["T2_ad_duration_s"] = round(
                            res["t_ad_end"] - res["t_ad_start"], 1)
                        if res["t_playable"] is not None:
                            res["T3_adend_to_playable_s"] = round(
                                res["t_playable"] - res["t_ad_end"], 1)
                elif res["t_playable"] is not None:
                    res["T1_play_to_ad_s"] = round(res["t_playable"] - res["t_tap"], 1)
                    res["T2_ad_duration_s"] = 0.0
                    res["T3_adend_to_playable_s"] = 0.0
            if res["t_playable"] is not None:
                res["total_s"] = res["t_playable"]
        except Exception as e:
            res["note"] = (res["note"] + " " + str(e)[:140]).strip()
        finally:
            try:
                await ctx.close()
            except Exception:
                pass
        print(json.dumps(res, ensure_ascii=False), flush=True)
        return res


def summary_md(results, args):
    lines = [f"# Playgama vs GM QA（GH Actions, throttle={args.throttle}, "
             f"window={args.window}s）", ""]
    for src in ("playgama", "gm"):
        rows = [r for r in results if r["source"] == src]
        ok = [r for r in rows if r["status"] == "ok"]
        lines.append(f"## {src}: ok {len(ok)}/{len(rows)}"
                     f"（ad_seen {sum(r['ad_seen'] for r in rows)}，"
                     f"skipped {sum(r['skipped'] for r in rows)}）")

        def med(key, pool):
            v = [r[key] for r in pool if r[key] is not None]
            return f"{statistics.median(v):.1f}s (n={len(v)})" if v else "n/a"

        lines += [f"- T1 点Play→广告开始 中位数: {med('T1_play_to_ad_s', ok)}",
                  f"- T2 广告时长 中位数: {med('T2_ad_duration_s', ok)}",
                  f"- T3 广告结束→可玩 中位数: {med('T3_adend_to_playable_s', ok)}",
                  f"- total 中位数: {med('total_s', ok)}", ""]
    lines += ["| 源 | 游戏 | 状态 | T1 | T2 | T3 | total | 广告 | SKIP |",
              "|---|---|---|---|---|---|---|---|---|"]
    for r in results:
        lines.append(f"| {r['source']} | {r['title']} | {r['status']} | "
                     f"{r['T1_play_to_ad_s']} | {r['T2_ad_duration_s']} | "
                     f"{r['T3_adend_to_playable_s']} | {r['total_s']} | "
                     f"{r['ad_seen']} | {r['skipped']} |")
    lines += ["", "注：可玩=连续2帧有内容（脚本口径），真进菜单以 shots/ 截图人工复核为准。"]
    return "\n".join(lines) + "\n"


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("targets")
    ap.add_argument("out")
    ap.add_argument("--workers", type=int, default=4)
    ap.add_argument("--throttle", choices=["none", "fast4g"], default="none")
    ap.add_argument("--window", type=int, default=90)
    args = ap.parse_args()
    targets = json.load(open(args.targets))
    shots_dir = os.path.join(args.out, "shots")
    os.makedirs(shots_dir, exist_ok=True)
    from playwright.async_api import async_playwright
    sem = asyncio.Semaphore(args.workers)
    async with async_playwright() as p:
        browser = await p.chromium.launch(
            args=["--no-sandbox", "--disable-dev-shm-usage"])
        results = await asyncio.gather(
            *[check_one(browser, g, sem, args, shots_dir) for g in targets])
        await browser.close()
    with open(os.path.join(args.out, "results.json"), "w") as f:
        json.dump(results, f, ensure_ascii=False, indent=1)
    md = summary_md(results, args)
    with open(os.path.join(args.out, "summary.md"), "w") as f:
        f.write(md)
    print(md)
    print("DONE", len(results))


if __name__ == "__main__":
    asyncio.run(main())
