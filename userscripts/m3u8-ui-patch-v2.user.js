// ==UserScript==
// @name         M3U8 Detector UI Patch v2
// @name:zh-CN   M3U8侦测器悬浮窗UI增强补丁 v2
// @namespace    https://chat.openai.com/m3u8-ui-patch
// @version      2.0.0
// @description  Patch the floating UI of the M3U8 detector userscript: visible collapsed pill, better cards, better buttons, mobile-friendly layout.
// @description:zh-CN  增强 m3u8 视频侦测下载器悬浮窗 UI：隐藏后清晰可见、卡片更美观、按钮更清楚、移动端更友好。
// @match        *://*/*
// @exclude      *://www.diancigaoshou.com/*
// @exclude      *://mail.qq.com/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    const PATCH_ID = 'm3u8-detector-ui-patch-v2';

    const upgradedCSS = `
        :host { all: initial; }
        * { box-sizing: border-box; margin: 0; padding: 0; }

        .trigger-pill,
        .media-card,
        .action-btn {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
        }

        .trigger-pill {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 42px;
            height: 42px;
            border-radius: 999px;
            background:
                radial-gradient(circle at 30% 20%, rgba(255,255,255,.26), rgba(255,255,255,0) 42%),
                linear-gradient(180deg, rgba(36,36,40,.90), rgba(14,14,16,.86));
            backdrop-filter: blur(18px) saturate(150%);
            -webkit-backdrop-filter: blur(18px) saturate(150%);
            border: 1px solid rgba(255, 255, 255, 0.24);
            cursor: pointer;
            transition:
                width .22s ease,
                height .22s ease,
                transform .18s ease,
                opacity .18s ease,
                background .18s ease,
                border-color .18s ease,
                box-shadow .18s ease;
            box-shadow:
                0 12px 34px rgba(0, 0, 0, 0.36),
                inset 0 1px 0 rgba(255,255,255,.16);
            position: relative;
            user-select: none;
            touch-action: none;
        }

        .trigger-pill:hover {
            background:
                radial-gradient(circle at 30% 20%, rgba(255,255,255,.32), rgba(255,255,255,0) 42%),
                linear-gradient(180deg, rgba(48,48,54,.96), rgba(22,22,25,.92));
            border-color: rgba(255, 255, 255, 0.40);
            box-shadow:
                0 16px 42px rgba(0, 0, 0, 0.46),
                inset 0 1px 0 rgba(255,255,255,.20);
            transform: translateY(-1px) scale(1.035);
        }

        .trigger-pill:active {
            cursor: grabbing;
            transform: scale(.98);
        }

        .trigger-icon {
            width: 19px;
            height: 19px;
            opacity: 0.96;
            filter: brightness(0) invert(1);
            pointer-events: none;
        }

        .trigger-badge {
            position: absolute;
            top: -6px;
            right: -6px;
            min-width: 19px;
            height: 19px;
            border-radius: 999px;
            background: linear-gradient(180deg, #FF5F57, #FF2D20);
            color: #fff;
            font-size: 10px;
            font-weight: 800;
            line-height: 19px;
            text-align: center;
            padding: 0 6px;
            box-shadow: 0 4px 12px rgba(255, 69, 58, 0.52);
            display: none;
        }

        .trigger-badge[data-count]:not([data-count="0"]) { display: block; }

        .media-list {
            margin-top: 10px;
            display: flex;
            flex-direction: column;
            gap: 8px;
            max-height: min(440px, calc(100vh - 86px));
            overflow-y: auto;
            overflow-x: hidden;
            padding: 2px;
            scrollbar-width: thin;
            scrollbar-color: rgba(255, 255, 255, 0.18) transparent;
        }

        .media-list::-webkit-scrollbar { width: 5px; }
        .media-list::-webkit-scrollbar-thumb {
            background: rgba(255, 255, 255, 0.20);
            border-radius: 999px;
        }

        .media-card {
            background:
                linear-gradient(180deg, rgba(44,44,48,.90), rgba(20,20,23,.88));
            backdrop-filter: blur(20px) saturate(145%);
            -webkit-backdrop-filter: blur(20px) saturate(145%);
            border: 1px solid rgba(255, 255, 255, 0.14);
            border-radius: 14px;
            padding: 10px 11px;
            display: grid;
            grid-template-columns: auto minmax(90px, 1fr) auto auto;
            align-items: center;
            gap: 8px;
            font-size: 12px;
            color: #f2f2f7;
            transition: transform 0.16s ease, border-color .16s ease, background .16s ease, box-shadow .16s ease;
            min-width: 330px;
            max-width: min(480px, calc(100vw - 32px));
            white-space: nowrap;
            box-shadow:
                0 12px 34px rgba(0, 0, 0, 0.30),
                inset 0 1px 0 rgba(255,255,255,.08);
        }

        .media-card:hover {
            transform: translateY(-1px);
            background:
                linear-gradient(180deg, rgba(56,56,62,.96), rgba(28,28,32,.94));
            border-color: rgba(255, 255, 255, 0.25);
            box-shadow:
                0 16px 42px rgba(0, 0, 0, 0.40),
                inset 0 1px 0 rgba(255,255,255,.12);
        }

        .media-type-tag {
            font-size: 10px;
            font-weight: 850;
            padding: 3px 7px;
            border-radius: 7px;
            flex-shrink: 0;
            text-transform: uppercase;
            letter-spacing: 0.35px;
            border: 1px solid rgba(255,255,255,.08);
        }

        .media-type-tag.m3u8  {
            background: rgba(64, 156, 255, 0.24);
            color: #9FD0FF;
        }

        .media-type-tag.video {
            background: rgba(82, 196, 26, 0.20);
            color: #A7F56F;
        }

        .media-path {
            overflow: hidden;
            text-overflow: ellipsis;
            color: rgba(255, 255, 255, 0.74);
            font-size: 11.5px;
            min-width: 0;
        }

        .media-duration {
            color: rgba(255, 255, 255, 0.48);
            font-size: 11px;
            flex-shrink: 0;
        }

        .media-actions {
            display: flex;
            gap: 5px;
            flex-shrink: 0;
            align-items: center;
        }

        .action-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            padding: 5px 9px;
            border-radius: 7px;
            border: 1px solid transparent;
            cursor: pointer;
            font-size: 11px;
            font-weight: 650;
            color: #fff;
            transition: transform 0.12s ease, background 0.15s ease, border-color .15s ease, color .15s ease;
            white-space: nowrap;
        }

        .action-btn:hover { transform: translateY(-1px); }

        .action-btn.copy {
            background: rgba(255, 255, 255, 0.09);
            color: rgba(255, 255, 255, 0.84);
            border-color: rgba(255,255,255,.08);
        }
        .action-btn.copy:hover  {
            background: rgba(255, 255, 255, 0.17);
            color: #fff;
            border-color: rgba(255,255,255,.16);
        }
        .action-btn.copy:active { background: rgba(255, 255, 255, 0.06); }

        .action-btn.download {
            background: rgba(64, 156, 255, 0.25);
            color: #9FD0FF;
            border-color: rgba(100, 190, 255, .16);
        }
        .action-btn.download:hover  {
            background: rgba(64, 156, 255, 0.38);
            color: #C6E4FF;
            border-color: rgba(100, 190, 255, .28);
        }
        .action-btn.download:active { background: rgba(64, 156, 255, 0.18); }

        .action-btn.stop {
            background: rgba(255, 69, 58, 0.24);
            color: #FF8A83;
            border-color: rgba(255, 110, 100, .18);
        }
        .action-btn.stop:hover  {
            background: rgba(255, 69, 58, 0.38);
            border-color: rgba(255, 110, 100, .30);
        }
        .action-btn.stop:active { background: rgba(255, 69, 58, 0.16); }

        .progress-bar-wrap {
            width: 52px;
            height: 4px;
            background: rgba(255, 255, 255, 0.10);
            border-radius: 999px;
            overflow: hidden;
            flex-shrink: 0;
        }

        .progress-bar-fill {
            height: 100%;
            background: linear-gradient(90deg, #409CFF, #9FD0FF);
            border-radius: 999px;
            transition: width 0.25s ease;
        }

        [data-shown="false"] .media-list { display: none; }

        [data-shown="false"] .trigger-pill {
            width: 50px;
            height: 26px;
            border-radius: 999px;
            background:
                radial-gradient(circle at 28% 20%, rgba(255,255,255,.24), rgba(255,255,255,0) 45%),
                linear-gradient(180deg, rgba(32,32,36,.94), rgba(10,10,12,.90));
            border: 1px solid rgba(255, 255, 255, 0.52);
            box-shadow:
                0 7px 24px rgba(0, 0, 0, 0.52),
                0 0 0 1px rgba(0, 0, 0, 0.18),
                inset 0 1px 0 rgba(255,255,255,.18);
            opacity: 0.97;
            backdrop-filter: blur(14px) saturate(145%);
            -webkit-backdrop-filter: blur(14px) saturate(145%);
        }

        [data-shown="false"] .trigger-pill::after {
            content: "M3U8";
            font-size: 9px;
            font-weight: 850;
            color: #fff;
            letter-spacing: 0.45px;
            line-height: 1;
            pointer-events: none;
            text-shadow: 0 1px 4px rgba(0,0,0,.48);
        }

        [data-shown="false"] .trigger-pill:hover {
            opacity: 1;
            transform: translateY(-1px) scale(1.08);
            background:
                radial-gradient(circle at 28% 20%, rgba(255,255,255,.32), rgba(255,255,255,0) 45%),
                linear-gradient(180deg, rgba(48,48,54,.98), rgba(18,18,21,.96));
            border-color: rgba(255, 255, 255, 0.68);
            box-shadow:
                0 9px 30px rgba(0, 0, 0, 0.60),
                0 0 0 1px rgba(255, 255, 255, 0.12),
                inset 0 1px 0 rgba(255,255,255,.22);
        }

        [data-shown="false"] .trigger-icon,
        [data-shown="false"] .trigger-badge {
            display: none !important;
        }

        @media (max-width: 520px) {
            .media-card {
                min-width: 290px;
                grid-template-columns: auto minmax(80px, 1fr) auto;
            }
            .media-duration { display: none; }
            .media-actions { gap: 4px; }
            .action-btn { padding: 5px 8px; }
        }
    `;

    function patchShadowRoot(shadowRoot) {
        if (!shadowRoot || shadowRoot.getElementById(PATCH_ID)) return false;
        const hasTargetUI = shadowRoot.querySelector('.trigger-pill') && shadowRoot.querySelector('.media-list');
        if (!hasTargetUI) return false;

        const style = document.createElement('style');
        style.id = PATCH_ID;
        style.textContent = upgradedCSS;
        shadowRoot.appendChild(style);
        return true;
    }

    function scanAndPatch() {
        let patched = false;
        for (const el of document.querySelectorAll('*')) {
            if (el.shadowRoot) {
                patched = patchShadowRoot(el.shadowRoot) || patched;
            }
        }
        return patched;
    }

    scanAndPatch();

    const observer = new MutationObserver(() => scanAndPatch());
    observer.observe(document.documentElement, { childList: true, subtree: true });

    setInterval(scanAndPatch, 1500);
})();
