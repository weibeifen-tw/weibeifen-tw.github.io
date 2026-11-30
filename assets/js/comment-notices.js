/* Comment notices only; retired private messaging remains disabled. */
(function(){
  'use strict';
  window.WBCreateNotices=function(deps){
    var Store=deps.Store,seq=0;
    var api={on:deps.signedIn,notices:[],refresh:function(){return deps.getAuth().then(refresh).catch(function(){});}};
    function clear(){++seq;api.notices=[];var b=document.querySelector('.chat-btn');if(b)b.classList.remove('has-new');}
    async function refresh(A){
      var btn=document.querySelector('.chat-btn');if(!btn)return;
      var ticket=++seq,identity=Store.identity();
      function current(){var n=Store.identity();return ticket===seq&&n.version===identity.version&&n.uid===identity.uid&&n.state===identity.state;}
      var c=A.getClient(),uid=await deps.uidOf(c);
      if(!current())return;
      if(!uid||identity.state!=='member'||identity.uid!==uid){clear();return;}
      var r=await c.rpc('comment_notices');
      if(!current())return;
      api.notices=(!r.error&&r.data)||[];
      btn.classList.toggle('has-new',api.notices.length>0);
    }
    return {api:api,refresh:refresh,clear:clear};
  };
})();
