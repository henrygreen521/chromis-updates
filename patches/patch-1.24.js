/* Cooler "Couldn't load this page" screen for the browser */
WP.css('errors',`
.wmsg.err{position:absolute;inset:0;overflow:auto;display:flex;flex-direction:column;align-items:center;padding:32px 20px;box-sizing:border-box;
 background:linear-gradient(#ffffff08 1px,transparent 1px) 0 0/100% 28px,linear-gradient(90deg,#ffffff08 1px,transparent 1px) 0 0/28px 100%,radial-gradient(circle at 50% 25%,#2a1650,#0a0818 70%);
 color:#b9c2ff;font:13px/1.6 ui-monospace,Consolas,monospace;text-align:center;overflow-wrap:anywhere}
.wmsg.err:before{content:'';flex:none;width:72px;height:72px;margin-top:auto;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64' fill='none' stroke='%237df9ff' stroke-width='4' stroke-linecap='round'%3E%3Cpath d='M6 24q26-24 52 0M15 34q17-15 34 0M24 44q8-7 16 0'/%3E%3Cpath d='M10 8l44 50' stroke='%23ff4d8d'/%3E%3Ccircle cx='32' cy='53' r='2'/%3E%3C/svg%3E") center/contain no-repeat;filter:drop-shadow(0 0 10px #7df9ff);animation:errfloat 3s ease-in-out infinite}
.wmsg.err:after{content:'● SIGNAL LOST';margin:18px 0 auto;color:#ff4d8d;letter-spacing:4px;font-size:11px;animation:errblink 1.4s steps(2) infinite}
.wmsg.err b{font:800 26px/1.3 system-ui,sans-serif;color:#fff;text-shadow:3px 0 #ff2e88,-3px 0 #00e5ff;margin:14px 0 4px}
.wmsg.err br{display:none}
@keyframes errfloat{50%{transform:translateY(-10px)}}
@keyframes errblink{50%{opacity:.25}}
.rm .wmsg.err:before,.rm .wmsg.err:after{animation:none}`);
