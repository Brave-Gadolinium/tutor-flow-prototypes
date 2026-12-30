const palette={x:'#241f36',w:'#fffde5',y:'#ffda46',o:'#f58c2e',r:'#fb5451',b:'#ab3444',p:'#9862ff',v:'#5434ae',s:'#ffbc83',g:'#71da52',d:'#218060',a:'#50c7ff',t:'#3b65ae',m:'#985237'}
const sprites={
hero:`
.....xxxxxx
....xwwppppxx
...xwpppppppvx
..xpppppppppvvx
..xppxxxxxxxxvx
.xpvxmmmmmmmxvx
.xvxmmsmssmsmxvx
.xvxmssssssssxvx
.xvxssxsssxssxvx
..xxsoxsssxosxx
....xsssssssx
..xxxrrrrrrxxx
.xrrbxbbbybxpvx
xrbxspvvyvppsxx
xxxssxpppppxssx
..xxxmmmmmmxxx
....xvvxxvvx
...xmmxxxxmmx
...xxxx..xxxx`,
star:`
.....xx
....xyyx
....xwyx
xxxxwwyyxxxx
xwyyyyyyyyox
.xyyyyyyyox
..xyyyyyox
..xyyyyyo x
..xyyxxyo x
.xoxx..xxox
.xx......xx`.replaceAll(' ',''),
coin:`
...xxxxx
..xwyyyox
.xwyyoyoox
.xwyowyyox
.xwyowyyo x
.xyyowyyo x
.xyyoooyox
..xyyyyox
...xxxxx`.replaceAll(' ',''),
fire:`
.....xx
....xrx
....xrrx
..xx xrrx
..xrxrorxx
.xrrooorxrx
.xroooyoorx
xroooyyoorx
xrooywyyoox
.xoywwwyox
..xoyyyox
...xxxxx`.replace(' ',' .'.trim()),
chest:`
..xxxxxxxxxxxx
.xywwyyyyyyooyx
xyyrrrrrrrroyoyx
xyormmmmmmmoyoyx
xyommmmmmmmoyoyx
xyyyyyyyyyyyyyyx
xxxxxxxyyyxxxxxx
xyommmmyxymmyoyx
xyormmmyyymmyoyx
xyommmmmmmmmyoyx
xyyyyyyyyyyyyyyx
.xxxxxxxxxxxxxx`,
lock:`
...xxxxx
..xwwwwwx
.xwwxxxwwx
.xwx...xwx
.xwx...xwx
xxxxxxxxxxx
xwwwwwwwwwx
xwwwxxxwwwx
xwwwwxwwwwx
xwwwwxwwwwx
xxxxxxxxxxx`,
sword:`
.........xxx
........xwwx
.......xwwax
......xwwax
.....xwwax
.x..xwwax
xyxxwwax
.xyxxax
..xyxx
..xoxyx
.xox.xy x
xyx...x
.x`.replace(' ',''),
gem:`
..xxxxxxx
.xwawaaatx
xwwaawwaatx
xaaaaaaaaax
.xttaaattx
..xtaaatx
...xtatx
....xtx
.....x`,
cup:`
.xxxxxxxxxxx
.xwy yyyyyyox
xxwyyyyyyyo xx
xyxyyyyyyyxyx
xyxyyyyyyoxyx
.xxxyyyyoxxx
....xyyox
.....xyx
....xyyox
..xxxxxxxxx
..xmmmmmmmx
..xxxxxxxxx`.replaceAll(' ',''),
}
function icon(name,cls=''){
 const rows=sprites[name].trim().split('\n'), width=Math.max(...rows.map(r=>r.length))
 return '<svg aria-hidden="true" class="pic '+cls+'" shape-rendering="crispEdges" viewBox="0 0 '+width+' '+rows.length+'">'+rows.map((r,y)=>[...r].map((c,x)=>palette[c]?'<path fill="'+palette[c]+'" d="M'+x+' '+y+'h1v1h-1z"/>':'').join('')).join('')+'</svg>'
}
const points=[[53,139],[120,92],[196,127],[279,82],[344,128],[419,83]]
function landscape(canvas,region){
 const c=canvas.getContext('2d')
 let seed=187+region
 const rand=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n)
 function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),w,h)}
 function oval(x,y,w,h,color){
 for(let j=-h;j<=h;j++){let a=Math.round(w*Math.sqrt(1-j*j/h/h));box(x-a,y+j,2*a+1,1,color)}
 }
 const grass=['#95df62','#f0b857','#98dbcb'][region]
 box(0,0,480,200,['#79d7ff','#ffbf94','#acaaff'][region])
 for(let i=0;i<16;i++){
 let x=rand(490),y=rand(36)
 for(let j=0;j<7;j++)oval(x+rand(39),y,6+rand(14),rand(10)+1,'#fffde9')
 }
 for(let layer=0;layer<2;layer++)for(let x=-10;x<500;x+=28+rand(45)){
 let peak=rand(28)+5+layer*16
 for(let y=peak;y<78;y++){
 let a=Math.floor((y-peak)*.96)+rand(3)
 box(x-a,y,a+1,1,layer?'#6aacbc':'#9bcadf')
 box(x,y,a,1,layer?'#5086af':'#86b3d9')
 if(y-peak<9+rand(4))box(x-a,y,a*2,1,'#e5faff')
 }}
 for(let i=0;i<80;i++)oval(rand(480),64,18,rand(14)+5,'#438e78')
 box(0,68,480,132,grass)
 for(let i=0;i<100;i++)oval(rand(480),80+rand(120),rand(23),rand(8),'#fff37c44')
 for(let i=0;i<1500;i++){
 let x=rand(480),y=69+rand(131)
 box(x,y,rand(4)+1,1,'#337e5244')
 if(i%8===0){box(x,y-2,1,3,'#488850');box(x-1,y-3,3,2,i%3?'#fffbd9':'#ff675d')}
 }
 for(let y=68;y<200;y++){
 let x=247+Math.round(13*Math.sin(y/20)),w=5+Math.floor((y-68)/7)
 ;['#509658','#a66843','#ffdb87','#bcffff','#39b9ed'].forEach((col,i)=>box(x-w+i*2,y,2*w+12-i*4,1,col))
 box(x-w+rand(w+1)+7,y,rand(9)+2,1,'#affaff')
 }
 function tree(x,y,h){
 oval(x,y,h*.39,3,'#26724b77')
 box(x-2,y-9,5,9,'#744331')
 for(let k=0;k<3;k++){
 for(let j=0;j<h*.44;j++){
 let a=Math.floor(j*.65)+rand(2),Y=y-h+k*h*.21+j
 box(x-a,Y,a*2+1,1,'#195954')
 if(j<h*.36){box(x-a+1,Y,a*2,1,region===1?'#bd5830':'#208763');box(x-a+1,Y,a+rand(3),1,region===1?'#ff8b38':'#47b653')}
 if(j<h*.17)box(x-a,Y,a+1,1,region===2?'#ffffff':'#abdf57')
 }}}
 for(let i=0;i<65;i++)tree(rand(480),68+rand(13),12+rand(20))
 for(let i=0;i<38;i++)tree([9,78,157,305,383,469][rand(6)]+rand(26)-13,95+rand(80),19+rand(21))

 for(let i=1;i<points.length;i++){
 const [x,y]=points[i-1],[u,v]=points[i]
 for(let j=0;j<=u-x;j++){
 const z=y+(v-y)*(1-Math.cos(Math.PI*j/(u-x)))/2
 box(x+j,z-5,1,13,'#c88a53')
 box(x+j,z-6,1,11,'#ffdf91')
 box(x+j,z+rand(8)-4,1,1,'#edb968')
 if(i===3&&x+j>=213&&x+j<255){
 box(x+j,z-8,1,17,j%4?'#b46035':'#673935')
 box(x+j,z-8,1,13,j%4?'#ed9f50':'#985139')
 if(j%8===0)for(let dy of [-9,7]){box(x+j,z+dy-5,3,9,'#693940');box(x+j,z+dy-5,3,2,'#ffd989')}
 }
 }}
 function tower(x,y,h,roof){
 box(x-11,y-h,22,h,'#483451');box(x-10,y-h,19,h-1,'#9b87ad');box(x-9,y-h,13,h-2,'#ffebc1')
 for(let j=0;j<13;j++)box(x-9+rand(15),y-h+rand(h),4,2,'#ad809071')
 box(x-3,y-h+5,5,8,'#43304e')
 for(let j=0;j<17;j++){let a=Math.floor(j*.8);box(x-a-1,y-h-15+j,2*a+3,1,'#412f55');box(x-a,y-h-15+j,a,1,roof);box(x,y-h-15+j,a,1,'#853b68')}
 }
 tower(419,81,39,'#9e63ff');tower(400,82,24,'#976aff');tower(438,82,24,'#976aff')
 box(418,16,2,12,'#30273f');box(420,16,12,6,'#ff425c')
 tower(40,127,17,'#ff6043');tower(61,124,23,'#ff6043')
 for(let i=0;i<55;i++)tree(rand(480),193+rand(22),19+rand(30))
}
