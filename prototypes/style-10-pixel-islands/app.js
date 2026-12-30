const $=s=>document.querySelector(s)
const pages=['Карта мира','Навыки','Задания','Инвентарь','Достижения']
const symbols=['M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3z M9 2v17M15 5v17','M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z M19 2v5M16.5 4.5h5','M8 5H4v17h16V5h-4M8 2h8v5H8zM8 14l3 3 5-6','M9 5V2h6v3M4 20V10q0-5 5-5h6q5 0 5 5v10q0 2-2 2H6q-2 0-2-2M8 21v-8h8v8M10 9h4','M6 3h12v6a6 6 0 0 1-12 0zM6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 15v6M7 21h10']
const button=(text,action,cls='')=>`<button class="${cls}" data-do="${action}">${text}</button>`
const bar=(n,max)=>`<div class="bar"><i style="width:${100*n/max}%"></i></div>`
const chapters=['Остров мельниц','Янтарный берег','Ледяной архипелаг']
const lessons=[
 ['Переменные','Переменная хранит значение. Здесь в рюкзаке три ключа.','keys = 3\nprint(keys)','3','Сколько ключей в рюкзаке?',['2','3','4'],1],
 ['Условия','Если условие верно, выполняется команда с отступом.','if 5 > 2:\n    print("Вход")','Вход','Какое условие откроет ворота?',['1 > 2','2 > 5','5 > 2'],2],
 ['Циклы','Цикл for повторяет действие. range(3) выдаёт числа 0, 1 и 2. На каждом шаге герой зажигает один фонарь.','for i in range(3):\n    print("Свет")','Свет · Свет · Свет','Сколько фонарей зажжёт герой с range(5)?',['5','4','6'],0],
 ['Списки','Номера предметов в списке начинаются с нуля.','bag = ["Меч", "Щит"]\nprint(bag[0])','Меч','Что хранится в bag[1]?',['Меч','Щит','Ничего'],1],
 ['Функции','Функция объединяет команды. Каждый вызов heal() возвращает 4 очка здоровья.','def heal():\n    return 4\nprint(heal())','4','Чему равно heal() + heal()?',['4','6','8'],2],
 ['Страж замка','Чтобы победить стража, посчитай силу трёх ударов. После каждого удара к сумме прибавляется 2.','power = 0\nfor i in range(3):\n    power += 2','Первый удар → 2','Чему равна power после цикла?',['3','6','8'],1],
 ['Строки','Знак + соединяет строки.','print("Лес" + "ок")','Лесок','Что даст "Кот" + "ик"?',['Кот ик','Котик','икКот'],1],
 ['Длина','len считает символы, включая пробелы.','print(len("Лес"))','3','Сколько символов в "Мой лес"?',['7','6','5'],0],
 ['Срезы','Срез до позиции 2 берёт два первых символа.','print("Река"[:2])','Ре','Что вернёт "Река"[:3]?',['ека','Река','Рек'],2],
 ['Замена','replace заменяет все совпадения.','print("кот".replace("к", "р"))','рот','Замени «а» на «о» в слове «мак».',['мок','ком','мак'],0],
 ['Регистр','upper переводит буквы в верхний регистр.','print("лес".upper())','ЛЕС','Что даст "Дом".upper()?',['дом','ДОМ','Дом'],1],
 ['Хранитель леса','Действуй по порядку. Сначала возьми срез, потом измени регистр.','word = "сосна"[:3]\nprint(word.upper())','Срез → сос','Что напечатает программа?',['сос','СОСНА','СОС'],2],
 ...['+','-','*','//','%','**'].map((op,i)=>[['Сложение','Вычитание','Умножение','Целая часть','Остаток','Ледяной маг'][i],['Сложи два числа.','Вычти второе число из первого.','Умножь числа.','Возьми целую часть от деления.','Найди остаток от деления.','Возведи первое число в степень, указанную вторым.'][i],'print(5 '+op+' 2)',[7,3,10,2,1,25][i],'Сколько будет 7 '+op+' 2?',[['7','9','5'],['5','7','9'],['12','10','14'],['3','4','2'],['2','1','3'],['14','21','49']][i],[1,0,2,0,1,2][i]])
]
const state={done:2,xp:1240,coins:350,gift:false,item:0,hw:false,loot:[],pet:true}
const items=['hero','sword','gem','cup']
let zoom=1,walk=false
let page=0,region=0,current=2
const dlg=$('dialog')
const avatar=()=>icon('hero','avatar skin'+state.item)
const level=()=>Math.floor(state.xp/200)+1
const reward=i=>i%6===5?[150,60]:[50,20]
function popup(content){
 dlg.innerHTML=button('×','close','close')+content
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
}
function render(){
 const {xp,coins,done,gift}=state
 $('#logo').innerHTML=icon('sword')+'CodeQuest'
 $('nav').innerHTML=pages.map((p,i)=>button(`<svg viewBox="0 0 24 24"><path d="${symbols[i]}"/></svg>`+p,'page:'+i,i===page?'active':'')).join('')
 $('#gift').innerHTML=button(icon('chest')+(gift?'Сундук открыт':'Подарок дня'),'gift')
 $('header').innerHTML=button(avatar()+'Миша <small>Ур. '+level()+'</small>','profile','profile')+button(icon('fire')+'7 дней','streak')+button(icon('star')+xp+' XP','profile')+button(icon('coin')+coins,'page:3')
 const start=region*6,n=Math.min(6,done-start)
 $('main').innerHTML='<div class="heading"><h1>'+pages[page]+'</h1>'+button('Python · Глава '+(region+1)+' ﹀','world','select')+'</div>'+(page===0?`
 <section class="map"><div class="scroll"><div class="scene" style="width:${zoom*100}%;min-width:${zoom*900}px">
 <canvas width="600" height="300"></canvas>
 ${points.map(([x,y],j)=>{
 const i=start+j,here=i===done
 return `<div class="pin ${here?'here':i<done?'passed':'locked'}" style="left:${x/6}%;top:${y/3}%">${here?avatar()+(state.pet?icon('fox','pet'):''):''}${button((here?'▶':i<done?'✓':icon('lock'))+'<span>'+lessons[i][0]+'</span>','lesson:'+i)}</div>`
 }).join('')}
 ${[[11,15],[36,27],[56,20],[78,12],[64,72],[23,76]].map(([x,y],i)=>`<b style="left:${x}%;top:${y}%;animation-delay:-${i*.3}s"></b>`).join('')}
 <div class="mill"></div>
 ${icon('boat','boat')}
 ${icon('boat','ship')}
 <div class="camp"></div>
 ${button(icon('chest')+'<span>Тайник</span>','treasure',state.loot.includes(region)?'treasure empty':'treasure')}
 </div></div>
 <div class="controls">${button('−','minus')}${button('К герою','center')}${button('+','plus')}</div></section>
 <div class="row"><article class="quest"><small>Глава ${region+1} / 3</small><h2>${chapters[region]}</h2>
 <div class="progress">${bar(n,6)}${n} / 6</div>
 ${button(n<6?'Продолжить · '+lessons[done][0]+' →':region<2?'Следующая глава →':'Все достижения →',n<6?'lesson:'+done:region<2?'region:'+(region+1):'page:4','primary')}</article>
 <article class="series">${icon('fire')}<small>Твоя самая длинная серия</small><h2>7 дней</h2>${week()}</article></div>
 `:details())
 if(!page){
 landscape($('canvas'),region,n)
 const s=$('.scroll'),pin=$('.here')||document.querySelectorAll('.pin')[5]
 s.scrollLeft=pin.offsetLeft-s.clientWidth/2
 s.scrollTop=pin.offsetTop-s.clientHeight/2
 let drag
 s.onpointerdown=e=>{
 if(e.pointerType!=='mouse'||e.target.closest('button'))return
 drag=[e.clientX+s.scrollLeft,e.clientY+s.scrollTop]
 s.setPointerCapture(e.pointerId)
 }
 s.onpointermove=e=>{if(drag){s.scrollLeft=drag[0]-e.clientX;s.scrollTop=drag[1]-e.clientY}}
 s.onlostpointercapture=()=>drag=null
 if(walk && $('.here') && n>0 && !matchMedia('(prefers-reduced-motion: reduce)').matches){
 const [x,y]=points[n-1], [u,v]=points[n]
 const dx=(x-u)*$('.scene').clientWidth/600,dy=(y-v)*$('.scene').clientHeight/300
 for(const el of document.querySelectorAll('.here svg')){
 el.animate(Array.from({length:31},(_,j)=>{
 const t=1-j/30
 return {translate:dx*t+'px '+(dy*(.5-.5*Math.cos(t*Math.PI))-Math.abs(Math.sin(t*4*Math.PI))*11)+'px'}
 }),{duration:1100,easing:'ease-in-out'})
 }
 }
 walk=false
 }
}
function week(){return '<div class="week">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map((d,i)=>'<div><i style="height:'+ [22,34,26,48,36,45,56][i]+'px"></i>'+d+'</div>').join('')+'</div>'}

function details(){
 const cards=(list)=>'<div class="grid">'+list.join('')+'</div>'
 const start=region*6
 if(page===1)return cards(lessons.slice(start,start+6).map(([name],j)=>{
 const i=start+j
 return button(icon(i<state.done?'star':i===state.done?'sword':'lock')+'<h2>'+name+'</h2>'+(i<state.done?'Освоено':i===state.done?'Изучить →':'Закрыто'),'lesson:'+i)
 }))
 if(page===2)return cards([button(icon('sword')+'<h2>Квест главы</h2>'+(state.done<18?lessons[state.done][0]:'Повторить финал'),'lesson:'+Math.min(17,state.done)),button(icon('gem')+'<h2>Домашнее задание</h2>'+(state.hw?'Решено':'Собери кристаллы →'),'homework')])
 if(page===3)return '<article class="preview">'+avatar()+'<h2>Выбери цвет плаща</h2>'+button(icon('fox')+(state.pet?' Оставить Рыжика дома':' Взять Рыжика с собой'),'pet','primary')+'</article>'+cards(['Аметист','Рубин','Аквамарин','Янтарь'].map((name,i)=>button(icon('hero','skin'+i)+'<h2>'+name+'</h2>'+(i===state.item?'Надето':i===0||state.owned?.includes(i)?'Надеть':icon('coin')+' 100 · Купить'),'wear:'+i)))
 return cards([['Первый шаг',1],['Мастер циклов',3],['Хранитель острова',6],['Следопыт',12],['Легенда гор',18]].map(([name,n])=>'<article>'+icon(state.done>=n?'cup':'lock')+'<h2>'+name+'</h2>'+bar(Math.min(n,state.done),n)+'<p>'+Math.min(n,state.done)+' / '+n+' уроков</p></article>'))
}
function lesson(i){
 current=i
 const [title,desc,code,out]=lessons[i]
 const [xp,money]=reward(i)
 if(i>state.done)return popup(icon('lock')+'<h2>'+title+'</h2><p>Сначала пройди «'+lessons[i-1][0]+'».</p>'+button('К текущему уроку','lesson:'+state.done,'primary'))
 const formatted=code.replace(/"[^"]*"|\b(for|in|range|print|if|def|return|len)\b|\d+/g,m=>'<em>'+m+'</em>')
 popup(`${i%6===5?icon('dragon','boss'):''}<small>${i%6===5?'Босс главы':'Мини-урок'} · 1 / 2</small>${bar(1,2)}
 <h2>${title}</h2><p>${desc}</p>
 <pre><button data-do="copy">Копировать</button>main.py\n\n${formatted}</pre>
 <p>Пример · ${out}</p>
 ${button('Проверить себя →','quiz','primary')} ${i<state.done?'Повторение':' +'+xp+' XP · '+money+' монет'}`)
}
function quiz(){
 const [, , , ,question,options]=lessons[current]
 popup('<small>Испытание · 2 / 2</small>'+bar(2,2)+'<h2>'+question+'</h2>'+options.map((a,i)=>button(a,'answer:'+i,'option')).join('')+'<p id="feedback" aria-live="polite"></p>'+button('← К теории','lesson:'+current))
}
function win(){
 const fresh=current===state.done
 const [xp,money]=reward(current)
 if(fresh){
 state.done++
 state.xp+=xp
 state.coins+=money
 }
 region=Math.floor(current/6)
 render()
 walk=fresh && current%6!==5
 popup('<div class="center">'+icon('cup')+'<h2>'+(current%6===5?'Страж побеждён!':'Верно!')+'</h2><p>'+(fresh?'+'+xp+' XP · +'+money+' монет':'Награда уже получена')+'</p><p>'+lessons[current][1]+'</p>'+bar(current%6+1,6)+button('На карту →','region:'+region,'primary')+' '+button('Ещё раз','quiz')+'</div>')
}
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-do]')
 if(!el)return
 const [op,v]=el.dataset.do.split(':'),i=Number(v)
 switch(op){
 case 'plus': case 'minus': case 'center':
 zoom=op==='center'?1:Math.min(1.75,Math.max(1,zoom+(op==='plus' ? 0.25 : -0.25)))
 render();return
 case 'treasure':
 if(state.loot.includes(region))return popup(icon('chest')+'<h2>Сокровище найдено</h2><p>В каждой главе спрятан один сундук.</p>')
 state.loot.push(region);state.coins+=45;render()
 return popup('<div class="center">'+icon('chest')+'<h2>Тайник острова!</h2><p>+45 монет · Найдено '+state.loot.length+' из 3</p>'+button('Дальше','close','primary')+'</div>')
 case 'pet':state.pet=!state.pet;render();return
 case 'close':return dlg.close()
 case 'page': page=i;break
 case 'region': region=i;page=0;break
 case 'lesson':return lesson(i)
 case 'quiz':return quiz()
 case 'answer':
 if(i===lessons[current][6])return win()
 el.classList.add('wrong')
 $('#feedback').textContent='Попробуй ещё раз. '+lessons[current][1]
 return
 case 'copy':
 try{await navigator.clipboard.writeText(lessons[current][2]);el.textContent='Готово'}catch{el.textContent='Выдели код вручную'}
 return
 case 'world':return popup('<h2>Миры Python</h2>'+chapters.map((name,j)=>button((j+1)+'. '+name+(state.done<j*6?' · Закрыто':''),state.done<j*6?'locked':'region:'+j,'option')).join(''))
 case 'locked':return popup('<h2>Заверши прошлую главу</h2>'+button('Продолжить','lesson:'+state.done,'primary'))
 case 'streak':return popup('<article class="series"><h2>7 дней подряд</h2>'+week()+'</article>')
 case 'profile':return popup('<div class="center">'+avatar()+'<h2>Миша · Уровень '+level()+'</h2>'+bar(state.xp%200,200)+'<p>До нового уровня '+(200-state.xp%200)+' XP</p>'+button('Сменить плащ','page:3','primary')+'</div>')
 case 'gift':
 if(!state.gift){state.coins+=30;state.gift=true;render();return popup(icon('chest')+'<h2>+30 монет!</h2>'+button('В инвентарь','page:3','primary'))}
 return popup('<h2>Подарок уже получен</h2>')
 case 'wear':
 state.owned??=[0]
 if(!state.owned.includes(i)){
 if(state.coins<100)return popup('<h2>Нужно 100 монет</h2>')
 state.coins-=100;state.owned.push(i)
 }
 state.item=i;break
 case 'homework':return popup(icon('gem')+'<h2>Собери кристаллы</h2><p>У тебя 2 кристалла. Сколько будет после трёх походов по 2 кристалла?</p>'+button('6','hint','option')+button('8','solve','option'))
 case 'hint':el.textContent='Добавь ещё два начальных кристалла';return
 case 'solve':state.hw=true;render();return popup('<h2>Верно! 2 + 3 × 2 = 8</h2>')
 }
 dlg.close()
 render()
 if(op!=='wear')window.scrollTo(0,0)
})
render()
