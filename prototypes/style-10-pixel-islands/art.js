const palette={x:'#241f36',w:'#fffde5',y:'#ffda46',o:'#f58c2e',r:'#fb5451',b:'#ab3444',p:'#9862ff',v:'#5434ae',s:'#ffbc83',g:'#71da52',d:'#218060',a:'#50c7ff',t:'#3b65ae',m:'#985237'}
const sprites={
dragon:`
.....x.........x
.....xyx.....xyx
xx...xoyxxxxx yox...xx
xrx..xrorr rrorx..xrx
xbrxxrrrrrrrrrrxxrbx
xbbxrxxrrrrrrxxrxbbx
.xbxrwyxrrrrxywrxbx
..xxrrrxxxxxxrrrxx
...xrrxooxooxrrx
....xxooxooxxx
.....xwxxxxwx
......xrrrrx
.......xxxx`.replaceAll(' ',''),
hero:`
.........xxxxxxx
.......xxwwpppppxx
......xwpppppppppvx
.....xwppppyyypppvvx
....xwppppyoaoypppvvx
....xppppppyoyppppvvx
...xpppvxxxxxxxxxppvvx
...xppxxmmmmmmmmmxxvvx..xx
...xpxmmoommmommmmxvvx.xwx
...xvxmmosmmsssmsmxvvxxwax
...xvxmsswsssswssmxvx.xwax
...xvxssxxssssxxssxvxxwax
...xvxsoxxssssxxosxvxxwax
....xxsssssssssssxxvxwax
..xxxrxssssmmsssxxrxxwax
.xrrrbrxxxxxxxxxrrbxxayxx
xrrbbxrrrrrrrrrrrbxxyyyox
xbxx.xpbbbyyybbbpvxxmxx
xx..xwpppxyoyxpppvxmx
...xssxpppxyxpppxssx
...xsxxmmmmoymmmxssx
....xxvpppppppvvvxx
.....xvvvxxxxvvvvx
.....xmmmx..xmmmx
....xmoomx..xmoomx
....xxxxxx..xxxxxx`,
fox:`
x.......x
xox...xox
xosxxxsox
xooooooox..xx
xoxoooxox.xwx
xwwoxowwxxox
.xwwwwwxoox
..xoxxoxxx
..xx.xx`,
boat:`
......x
.....wxr
....wwxrr
...wwwxrrr
..wwwwxrrrr
.wwwwwxrrrrr
......x
xmmmmmmmmmmmx
.xooooooooox
..xxxxxxxxx`,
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

