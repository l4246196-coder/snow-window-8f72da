(() => {
  if(new URLSearchParams(location.search).get('episode')!=='3')return;
  const E=window.Evening;
  E.live=true;
  E.title='Димас, ты в эфире!';
  // Object, pocket item, action label, reaction, sound, pose, visual accent
  const tricks={
    mic:['desk','phone','Включить запись храпа','Чат, это вентилятор! Я так не храплю!','phone','scared','ХР-Р-Р'],
    avatar:['tv','usb','Показать детские фотки','Маш, я тут в одних колготках! Убери!','chime','jump','Фото № 1'],
    freeze:['fridge','can','Заморозить газировку','А как мне теперь пить этот кирпич?','pop','shiver','−40°'],
    squeal:['sofa','toy','Подложить пищалку','Я ПЕРНУЛ?! А, это мышь…','squeak','jump','ПИ-И!'],
    crumbs:['bed','food','Насыпать сухарики','Почему моя подушка в панировке?!','rustle','scratch','ХРУСТ'],
    karaoke:['desk','remote','Запустить караоке','Чат, я не знаю слов! …Ладно, знаю.','remix','laugh','ЛА-ЛА!'],
    beard:['chair','tinsel','Прицепить бороду','Хо-хо-хо. Кто тут хотел получить по ушам?','laugh','angry','ХО-ХО'],
    tax:['table',null,'Выставить счёт за катки','Сорок семь обнимашек?! А можно в рассрочку?','chime','scratch','−47 ♥'],
    delay:['tv',null,'Включить эхо трансляции','Алло! Алло… Алло… МАША! Маша…','glitch','angry','ЭХО'],
    alarmcat:['fridge',null,'Записать мяу на дверцу','КИТТИ?! Господи, ты же у меня за спиной.','meow','scared','МЯУ!'],
    pillow:['bed',null,'Спрятать колонку с аплодисментами','Спасибо, спасибо! Я просто прилёг.','match','laugh','БРАВО!'],
    sponsor:['desk',null,'Подменить рекламу','Наш спонсор… лоток Китти? Серьёзно?','typing','scratch','РЕКЛАМА'],
    disco:['power',null,'Связать свет с криком','Чем громче я ору, тем ярче?! А-А-А!','power','jump','ДИСКО'],
    ears:['chair',null,'Показать рожки в камеру','Какие рожки? Я один в комнате… МАШ!','surprise','scared','LIVE'],
    ransom:['sofa',null,'Оставить записку от Китти','«Пульт у меня. Жду тунца». Даже подпись лапой!','meow','search','УЛИКА']
  };
  const stock={phone:'phone',drawer:'usb',cupboard:'food',den:'toy',tree:'tinsel',shelf:'remote',table:'can'};
  const prep={usb:['tv','drawer'],can:['fridge','table'],phone:['desk','phone'],toy:['sofa','den'],food:['bed','cupboard'],remote:['desk','shelf'],tinsel:['chair','tree']};
  const names={phone:'Диктофон',usb:'Семейный архив',can:'Газировка',toy:'Пищалка',food:'Сухарики',remote:'Пульт караоке',tinsel:'Мишура'};
  E.items=Object.fromEntries(Object.entries(names).map(([k,v])=>[k,[v,'Куда применить — '+E.layout[prep[k][0]][0].toLowerCase()+'.']]));
  E.pranks={}; E.tricks=tricks;
  for(const [id,[,,name,line,fx]] of Object.entries(tricks)){
    E.pranks[id]=name;
    E.cues[id]=[3.65,fx,.48];
    MorningLines[id]=['Дима',line];
  }
  const sets={concert:['karaoke','delay','disco'],catmail:['alarmcat','sponsor','ransom'],napshow:['mic','crumbs','pillow'],santa:['ears','beard','avatar'],lunch:['freeze','tax','squeal']};
  E.combos={concert:'Сольник Димаса',catmail:'Китти захватил эфир',napshow:'Сон в прямом эфире',santa:'Ёлка из Димаса',lunch:'Обед со спецэффектами'};
  for(const [k,name] of Object.entries(E.combos)){
    E.cues[k]=[2.6,'combo',.25];
    MorningLines[k]=['Чат','Клип сохранён! «'+name+'»'];
  }
  Object.assign(MorningLines,{
    intro:['Дима','Всем привет! Сегодня спокойный стрим. Маша уже спит.'],
    plan:['Маша','Китти, включай запись. Сейчас у него зрителей прибавится.'],
    finale:['Дима','Чат просит, чтобы следующий стрим вела ты.'],
    ending:['Маша','Тогда с тебя чай. И сорок семь обнимашек!'],
    perfect:['Дима','Пятнадцать клипов за вечер! Кто вообще это всё заказал?'],
    together:['Маша','Твой единственный платный подписчик. Китти.']
  });
  const stops=['table','sofa','fridge','tv','bed'];
  const shelters=['wardrobe','sofa','bed'];
  class Live extends E.Sim {
    constructor(...args){super(...args);this.route=0;this.anger=12;this.broadcast=0}
    get phase(){return this.done.length>=10?3:this.done.length>=5?2:1}
    get status(){
      if(this.chasing)return 'Беги в укрытие!';
      if(this.glance)return 'Смотрит назад!';
      if(this.sitting)return 'Эфир '+this.phase+'/3 · '+Math.max(0,Math.ceil(this.departure-this.round))+' с';
      return super.status;
    }
    computer(){super.computer();this.departure=15-this.phase*2}
    available(id){
      return shelters.includes(id)||stock[id]&&!this.taken.has(id)||Object.entries(tricks).some(([k,a])=>a[0]===id&&!this.prepared(k));
    }
    interact(id,value){
      if(this.scene||this.lost||!E.layout[id])return;
      if(this.hidden===id)return this.cancel();
      if(this.chasing)return shelters.includes(id)?this.plan(id,'hide'):this.walk(this.spots[id]);
      const opts=[];
      if(shelters.includes(id))opts.push({value:'hide',label:'Спрятаться'});
      if(!this.selected&&stock[id]&&!this.taken.has(id))opts.push({value:'take',label:'Взять · '+names[stock[id]]});
      for(const [k,[spot,item,label]] of Object.entries(tricks)){
        if(spot===id&&!this.prepared(k)&&item===(this.selected||null))opts.push({value:k,label});
      }
      if(!opts.length)return this.comment(this.selected?E.items[this.selected][1]:this.hint());
      if(!value&&opts.length>1)return this.emit('choice',{id,options:opts});
      const v=value||opts[0].value;
      if(opts.some(o=>o.value===v))this.plan(id,v);
    }
    startAction(){
      const v=this.activity.verb;
      if(this.target==='chair'&&(!this.sitting||!this.sneak||this.glance)){
        this.cancel();return this.comment('На цыпочках к креслу, пока Димас смотрит в монитор!');
      }
      super.startAction();
      if(tricks[v]){
        this.activity.duration=this.target==='chair'?.82:2.1+.2*this.phase;
        this.masha.action=this.target==='chair'?'pat':this.target==='bed'?'shake':'tap';
      }
    }
    applyAction(){
      const v=this.activity.verb,id=this.target;
      if(v==='hide')return super.applyAction();
      this.cancel();
      if(v==='take'){this.taken.add(id);return this.collect(stock[id])}
      if(id==='chair'&&(!this.sitting||this.glance))return this.comment('Он повернулся! Попробую ещё раз.');
      const item=tricks[v][1];
      if(item)this.items.splice(this.items.indexOf(item),1);
      if(id==='chair'){this.award(v);this.afterSlap=true;return}
      this.armed.push(v);
      this.emit('sfx','chime');
      this.comment('Ловушка готова. Димас проверит '+E.layout[this.trigger(v)][0].toLowerCase()+'.');
    }
    trigger(v){return v==='disco'?'desk':tricks[v][0]}
    award(v){
      if(this.done.includes(v))return;
      this.armed=this.armed.filter(k=>k!==v);
      this.done.push(v);this.anger=Math.min(100,this.anger+6);this.scenes.push(v);
      for(const [k,ids] of Object.entries(sets))if(!this.combos.includes(k)&&ids.every(i=>this.done.includes(i))){
        this.combos.push(k);this.scenes.push(k);
      }
    }
    checkFinish(){
      if(this.chasing||this.scene||this.scenes.length)return;
      if(!this.lives){this.lost=true;this.emit('lose')}
      else if(this.done.length===15||this.done.length>=13&&!this.offeredFinish){
        this.offeredFinish=true;this.emit('finish',this.done.length);
      }
    }
    pursue(msg){super.pursue(msg);this.huntTime=8+this.phase;this.reaction=.86-this.phase*.09}
    catchMasha(){
      super.catchMasha();
      const undone=this.armed.pop();
      if(undone){
        const item=tricks[undone][1];
        if(item)this.items.push(item);
        this.comment('Димас обезвредил последнюю ловушку!');
      }
    }
    watch(dt){
      super.watch(dt*(1+.13*this.phase));
      if(this.phase===3&&!this.hidden&&!this.chasing&&!this.sitting&&this.cooldown<=0&&this.masha.action==='walk'&&Math.abs(this.dima.s-this.masha.s)<155)this.pursue('Услышал шаги!');
    }
    errand(dt){
      if(this.sitting){
        const d=this.dima;
        this.round+=dt;
        const period=6.4-this.phase*.83;
        this.glance=this.round%period>period-1.45;
        d.action=this.glance?'sit':'gaming';d.dir=this.glance?-1:1;
        d.emotion=this.glance?'suspicious':'happy';
        if(this.round>=this.departure){
          this.trip++;
          const next=this.armed.map(v=>this.trigger(v)).find(k=>k!=='desk');
          if(this.phase>1&&this.lastHide&&this.trip%3===0)this.inspect(this.lastHide);
          else this.leave(next||stops[this.route++%stops.length]);
        }
        return;
      }
      const dest=this.intent,checking=this.checking;
      // The base episode cashes in every trap at the computer. Only fire local ones here.
      const pending=this.armed;
      this.armed=[];
      super.errand(dt*(1.12+.09*this.phase));
      this.armed=pending;
      if(!checking&&(this.sitting||this.wait!==null&&this.intent===dest&&this.wait>=.6)){
        for(const v of pending)if(this.trigger(v)===dest)this.award(v);
      }
    }
    hint(){
      if(this.chasing||this.checking||this.hidden)return super.hint();
      if(this.selected)return E.items[this.selected][1];
      if(this.items.length)return 'Выбери в кармане «'+names[this.items[0]]+'».';
      const source=Object.keys(stock).find(k=>!this.taken.has(k));
      if(source)return 'Забери «'+names[stock[source]]+'» — '+E.layout[source][0].toLowerCase()+'.';
      const next=Object.keys(tricks).find(k=>!this.prepared(k));
      if(!next)return 'Дождись, пока Дима обойдёт ловушки.';
      const [spot,,label]=tricks[next];
      return E.layout[spot][0]+' · '+label+(spot==='chair'?' · На цыпочках!':'');
    }
  }
  E.Sim=Live;
})();
