document.querySelectorAll('[data-terminal-demo]').forEach(function(root){
  var states={off:'OFF（已復歸）：兩組接點開路，兩燈熄滅。',run:'ON：53–54 閉合，綠燈亮；97–98 開路。',trip:'故障跳脫：53–54 開路，97–98 閉合，紅燈亮。'};
  root.querySelectorAll('[data-terminal-state]').forEach(function(button){
    button.addEventListener('click',function(){
      var state=button.dataset.terminalState;
      ['run','trip'].forEach(function(key){
        var x=key==='run'?90:230, active=state===key;
        root.querySelector('[data-terminal-contact="'+key+'"]').setAttribute('d',active?'M'+x+' 135V92':'M'+x+' 135L'+(x+22)+' 101');
        root.querySelector('[data-terminal-wire="'+key+'"]').setAttribute('stroke',active?'#477e59':'#30465b');
        root.querySelector('[data-terminal-lamp="'+key+'"]').setAttribute('fill',active?(key==='run'?'#6daf79':'#d46b65'):'#d2d7db');
      });
      root.querySelectorAll('[data-terminal-state]').forEach(function(b){b.setAttribute('aria-pressed',String(b===button));});
      root.querySelector('[data-terminal-status]').textContent=states[state];
    });
  });
});