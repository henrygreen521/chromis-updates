/* Full-page, clean "Couldn't load this page" screen for the browser */
WP.css('errors',`
.wmsg.err{max-width:none;width:100%;min-height:100%;margin:0;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;
 padding:48px max(32px,calc(50% - 320px));text-align:left;background:#111317;color:#9aa3af;font:13px/1.7 ui-monospace,Consolas,monospace;overflow-wrap:anywhere}
.wmsg.err:before{content:'CONNECTION ERROR';align-self:flex-start;border-left:3px solid #e5484d;padding-left:10px;color:#e5484d;font:600 12px/1.4 system-ui,sans-serif;letter-spacing:2px}
.wmsg.err b{display:block;margin:20px 0 16px;padding-bottom:20px;border-bottom:1px solid #2a2e35;color:#f3f4f6;font:600 30px/1.25 system-ui,sans-serif;letter-spacing:-.4px}
.wmsg.err br{display:none}`);
/* clears the earlier neon version if that one was already published */
WP.css('errors-reset',`
.wmsg.err:after{content:none}
.wmsg.err:before{flex:initial;width:auto;height:auto;margin:0;background:none;filter:none;animation:none}
.wmsg.err b{text-shadow:none}`);
