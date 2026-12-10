(() => {
  "use strict";
  document.querySelectorAll("[data-selector-lesson]").forEach(root => {
    const fs=root.querySelector("[data-sl-fs]"), one=root.querySelector("[data-sl-one]"), two=root.querySelector("[data-sl-two]"), status=root.querySelector("[data-sl-status]");
    if(!fs||!one||!two||!status)return;
    function render(){
      const input=fs.value==="1", auto=input&&one.value==="A", manual=input&&one.value==="M", a=manual&&two.value==="A", b=manual&&two.value==="B";
      const state={input,auto,manual,a,b};
      root.querySelectorAll("[data-sl-path]").forEach(path=>path.setAttribute("stroke",state[path.dataset.slPath]?"#a84f48":"#888"));
      status.textContent=!input?"FS 斷開：後方無法從此路徑取得電源。":auto?"自動支路可取得電源；COS2 無手動輸入。":!manual?"COS1 OFF：公共端仍可取得電源，兩組輸出斷開。":a?"COS2 設備 A 支路可取得電源。":b?"COS2 設備 B 支路可取得電源。":"COS2 公共端可取得電源，但兩組輸出斷開。";
    }
    [fs,one,two].forEach(el=>el.addEventListener("change",render));
    render();
  });
})();
