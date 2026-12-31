
    (() => {
      const magicBg = document.getElementById('magicBg');
      const floatLayer = document.getElementById('floatLayer');
      const confettiLayer = document.getElementById('confettiLayer');
      const heartLayer = document.getElementById('heartLayer');
      const candles = [...document.querySelectorAll('.candle-wrap')];
      const startMicBtn = document.getElementById('startMic');
      const manualBlowBtn = document.getElementById('manualBlow');
      const restartBtn = document.getElementById('restart');
      const micFill = document.getElementById('micFill');
      const micPercent = document.getElementById('micPercent');
      const sensitivity = document.getElementById('sensitivity');
      const sensitivityValue = document.getElementById('sensitivityValue');
      const statusEl = document.getElementById('status');
      const pandaSpeech = document.getElementById('pandaSpeech');
      const celebration = document.getElementById('celebration');
      const closeCelebration = document.getElementById('closeCelebration');
      const sensitivityNames = ['Very Gentle','Gentle','Balanced','Strong','Very Strong'];
      const sensitivitySettings = [
        {trigger:22,charge:5.2,rmsFloor:.012,lowFloor:15},
        {trigger:27,charge:4.7,rmsFloor:.016,lowFloor:19},
        {trigger:34,charge:4.2,rmsFloor:.020,lowFloor:24},
        {trigger:42,charge:3.8,rmsFloor:.026,lowFloor:29},
        {trigger:50,charge:3.3,rmsFloor:.032,lowFloor:35}
      ];
      let litCount = candles.length;
      let stream = null;
      let audioContext = null;
      let analyser = null;
      let source = null;
      let animationFrame = null;
      let micRunning = false;
      let blowCharge = 0;
      let frameCount = 0;
      let baselineLow = 0;
      let baselineRms = 0;
      let celebrationShown = false;

      for(let i=0;i<55;i++){
        const star=document.createElement('span'); star.className='star';
        star.style.left=Math.random()*100+'%'; star.style.top=Math.random()*100+'%';
        star.style.animationDelay=(Math.random()*3)+'s'; star.style.animationDuration=(1.8+Math.random()*2.5)+'s';
        magicBg.appendChild(star);
      }
      const emojis=['❤️','💕','🦋','✨','🌸','⭐','🎀','💗','🐼'];
      for(let i=0;i<26;i++){
        const item=document.createElement('span'); item.className='float-item';
        item.textContent=emojis[i%emojis.length]; item.style.left=(Math.random()*100)+'%';
        item.style.setProperty('--dur',(12+Math.random()*15)+'s'); item.style.setProperty('--delay',(-Math.random()*22)+'s');
        floatLayer.appendChild(item);
      }
      sensitivity.addEventListener('input',()=>{
        const val=Number(sensitivity.value);
        sensitivityValue.textContent=sensitivityNames[val-1];
      });
      function setStatus(text,error=false){statusEl.textContent=text;statusEl.classList.toggle('error',error)}
      function setMicLevel(level){
        const value=Math.max(0,Math.min(100,Math.round(level)));
        micFill.style.width=value+'%'; micPercent.textContent=value+'%';
      }
      function extinguishNext(sourceName='manual'){
        if(litCount<=0)return;
        const next=candles.find(c=>!c.classList.contains('out'));
        if(!next)return;
        next.classList.add('out');
        litCount--;
        const remaining=litCount;
        pandaSpeech.textContent=remaining===0?'All candles are out! The magic is beginning... ✨':`Wonderful! ${remaining} candle${remaining===1?'':'s'} still glowing. Keep going!`;
        setStatus(sourceName==='mic'?`Blow detected — candle extinguished. ${remaining} remaining.`:`Manual blow — candle extinguished. ${remaining} remaining.`);
        if(remaining===0)finishBirthday();
      }
      function finishBirthday(){
        stopMicrophone(false);
        manualBlowBtn.disabled=true;
        celebrationShown=true;
        playBirthdayMelody();
        setTimeout(()=>{celebration.classList.add('show');celebrate();},700);
      }
      function playBirthdayMelody(){
        try{
          const ctx=new (window.AudioContext||window.webkitAudioContext)();
          const notes=[264,264,297,264,352,330,264,264,297,264,396,352,264,264,528,440,352,330,297,466,466,440,352,396,352];
          const durations=[.23,.23,.46,.46,.46,.92,.23,.23,.46,.46,.46,.92,.23,.23,.46,.46,.46,.46,.46,.23,.23,.46,.46,.46,.92];
          let when=ctx.currentTime+.06;
          notes.forEach((freq,i)=>{
            const osc=ctx.createOscillator(),gain=ctx.createGain();
            osc.type='sine';osc.frequency.value=freq;
            gain.gain.setValueAtTime(.0001,when);
            gain.gain.exponentialRampToValueAtTime(.12,when+.02);
            gain.gain.exponentialRampToValueAtTime(.0001,when+durations[i]*.92);
            osc.connect(gain);gain.connect(ctx.destination);
            osc.start(when);osc.stop(when+durations[i]+.03);when+=durations[i];
          });
          setTimeout(()=>ctx.close().catch(()=>{}),Math.ceil((when-ctx.currentTime)*1000)+300);
        }catch(err){
          setStatus('Birthday melody unavailable, but the celebration continues.',true);
        }
      }
      function celebrate(){
        const colors=['#ff84b8','#c9a8ff','#fff','#ffd978','#75dfbf','#ffb1ce'];
        for(let i=0;i<130;i++){
          const c=document.createElement('span');c.className='confetti';c.style.left=Math.random()*100+'%';
          c.style.background=colors[i%colors.length];c.style.setProperty('--x',(Math.random()*300-150)+'px');
          c.style.setProperty('--t',(2.4+Math.random()*2.8)+'s');c.style.animationDelay=(Math.random()*1.4)+'s';
          confettiLayer.appendChild(c);setTimeout(()=>c.remove(),6500);
        }
        for(let i=0;i<34;i++){
          const h=document.createElement('span');h.className='heart-burst';
          h.textContent=['❤️','💗','💕','✨'][i%4];h.style.left=(5+Math.random()*90)+'%';h.style.bottom=(3+Math.random()*12)+'%';
          h.style.setProperty('--hx',(Math.random()*240-120)+'px');h.style.animationDelay=(Math.random()*1.2)+'s';
          heartLayer.appendChild(h);setTimeout(()=>h.remove(),5000);
        }
      }
      function restartBirthday(){
        stopMicrophone(false);
        candles.forEach(c=>c.classList.remove('out'));
        litCount=candles.length;celebrationShown=false;celebration.classList.remove('show');
        manualBlowBtn.disabled=false;setMicLevel(0);blowCharge=0;frameCount=0;
        pandaSpeech.textContent='Ready when you are! Make a wish, Barsha 💗';
        setStatus('Birthday restarted. The candles are glowing again!');
      }
      function stopMicrophone(updateStatus=true){
        micRunning=false;
        if(animationFrame)cancelAnimationFrame(animationFrame);
        animationFrame=null;
        if(source){try{source.disconnect()}catch{}source=null}
        if(analyser){try{analyser.disconnect()}catch{}analyser=null}
        if(stream){stream.getTracks().forEach(track=>track.stop());stream=null}
        if(audioContext){audioContext.close().catch(()=>{});audioContext=null}
        blowCharge=0;frameCount=0;setMicLevel(0);
        startMicBtn.disabled=false;startMicBtn.textContent='🎤 Start Microphone';
        if(updateStatus)setStatus('Microphone stopped. Use Manual Blow if needed.');
      }
      async function startMicrophone(){
        if(micRunning){stopMicrophone();return}
        if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
          setStatus('Microphone unavailable here. Use localhost or HTTPS, or press Manual Blow.',true);return;
        }
        setStatus('Requesting microphone permission...');
        try{
          stream=await navigator.mediaDevices.getUserMedia({
            audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1}
          });
          const AudioContextClass=window.AudioContext||window.webkitAudioContext;
          audioContext=new AudioContextClass();
          if(audioContext.state==='suspended')await audioContext.resume();
          source=audioContext.createMediaStreamSource(stream);
          analyser=audioContext.createAnalyser();
          analyser.fftSize=1024;analyser.smoothingTimeConstant=.72;
          source.connect(analyser);
          const freq=new Uint8Array(analyser.frequencyBinCount);
          const time=new Uint8Array(analyser.fftSize);
          const settings=sensitivitySettings[Number(sensitivity.value)-1];
          micRunning=true;startMicBtn.textContent='⏹ Stop Microphone';startMicBtn.disabled=false;
          setStatus('Microphone active — calibrating room sound...');
          function tick(){
            if(!micRunning)return;
            analyser.getByteFrequencyData(freq);analyser.getByteTimeDomainData(time);
            let rmsSum=0;
            for(let i=0;i<time.length;i++){const v=(time[i]-128)/128;rmsSum+=v*v}
            const rms=Math.sqrt(rmsSum/time.length);
            let low=0,mid=0,high=0;
            const binHz=audioContext.sampleRate/analyser.fftSize;
            for(let i=0;i<freq.length;i++){
              const hz=i*binHz;
              if(hz>=70&&hz<=700)low+=freq[i];
              else if(hz>700&&hz<=2200)mid+=freq[i];
              else if(hz>2200&&hz<=5000)high+=freq[i];
            }
            const lowAvg=low/Math.max(1,Math.floor(700/binHz)-Math.floor(70/binHz));
            const midAvg=mid/Math.max(1,Math.floor(2200/binHz)-Math.floor(700/binHz));
            const highAvg=high/Math.max(1,Math.floor(5000/binHz)-Math.floor(2200/binHz));
            frameCount++;
            if(frameCount<=25){baselineLow=(baselineLow*(frameCount-1)+lowAvg)/frameCount;baselineRms=(baselineRms*(frameCount-1)+rms)/frameCount;animationFrame=requestAnimationFrame(tick);return}
            const lowAbove=Math.max(0,lowAvg-baselineLow*1.18-settings.lowFloor);
            const rmsAbove=Math.max(0,rms-baselineRms-settings.rmsFloor);
            const windRatio=lowAvg/(midAvg+highAvg+1);
            const speechPenalty=(midAvg+highAvg)/(lowAvg+1);
            const blowScore=Math.min(100,(lowAbove/1.35*100)+(rmsAbove*260));
            const isWind=lowAbove>8&&rmsAbove>.012&&windRatio>.72&&speechPenalty<2.6;
            const level=isWind?Math.min(100,blowScore):Math.min(100,rms*180);
            setMicLevel(level);
            const currentSettings=sensitivitySettings[Number(sensitivity.value)-1];
            if(isWind&&level>=currentSettings.trigger){blowCharge+=currentSettings.charge}
            else{blowCharge=Math.max(0,blowCharge-7)}
            if(blowCharge>=100){
              blowCharge=0;
              extinguishNext('mic');
              if(litCount>0)setStatus('Genuine sustained blow detected! Keep blowing...');
            }
            animationFrame=requestAnimationFrame(tick);
          }
          animationFrame=requestAnimationFrame(tick);
        }catch(err){
          stopMicrophone(false);
          const denied=err&&err.name==='NotAllowedError';
          setStatus(denied?'Microphone permission denied. Allow access in browser settings, or use Manual Blow.':'Could not start microphone. Use Manual Blow.',true);
        }
      }
      startMicBtn.addEventListener('click',startMicrophone);
      manualBlowBtn.addEventListener('click',()=>extinguishNext('manual'));
      restartBtn.addEventListener('click',restartBirthday);
      candles.forEach(c=>c.addEventListener('click',()=>{if(!c.classList.contains('out'))extinguishNext('manual')}));
      closeCelebration.addEventListener('click',()=>celebration.classList.remove('show'));
      celebration.addEventListener('click',e=>{if(e.target===celebration)celebration.classList.remove('show')});
      window.addEventListener('beforeunload',()=>stopMicrophone(false));
      window.addEventListener('pagehide',()=>stopMicrophone(false));
    })();
  