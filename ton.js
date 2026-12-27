//とんすけ 机の上
const TALK=[
    "……覗き見はよくありませんよ。私の日記です。",
    "ふむ、今日も持ち主は何か作っているようです。",
    "観察は根気が大事です。怪獣でも。",
    "メガネ、曇っていませんか。私のではなく、あなたのです。",
    "別に、読まれてうれしいわけではありませんよ。",
    "このノート、なかなか書きやすいんです。",
];
const EAT_TALK=["もぐ……おにぎりは鮭に限ります。","……あげませんよ。","もぐもぐ……失礼、食事中です。"];
const SLEEP_TALK=["むにゃ……その関数名は……ダメです……","……すぴー。"];


function pick(r)
{
    return r[Math.floor(Math.random()*r.length)];
}

let anims=null;
let ctx=null;
let act="read";
let frame=0;
let act_until=0;
let fusen_until=0;

function draw(g)
{
    ctx.clearRect(0,0,32,32);
    for(let y=0;y<32;y++){
        for(let x=0;x<32;x++){
            let c=g[y][x];
            if(c=="."){
                continue;
            }
            ctx.fillStyle=TonSprite.PAL[c];
            ctx.fillRect(x,y,1,1);
        }
    }
}

function is_night()
{
    let h=new Date().getHours();
    return h<5;
}

function say(text, ms)
{
    let f=document.getElementById("fusen");
    f.textContent=text;
    f.hidden=false;
    fusen_until=Date.now()+(ms || 3500);
}

function idle_act()
{
    if(is_night()){
        return "sleep";
    }
    return "read";
}

function tick()
{
    let now=Date.now();
    if(act_until>0 && now>act_until){
        act=idle_act();
        act_until=0;
    }
    if(fusen_until>0 && now>fusen_until){
        document.getElementById("fusen").hidden=true;
        fusen_until=0;
    }
    let r=anims[act] || anims.stand;
    frame++;
    draw(r[frame%r.length]);
}

function poke()
{
    if(act=="sleep"){
        say(pick(SLEEP_TALK));
        return;
    }
    if(Math.random()<0.3){
        act="eat"+Math.floor(Math.random()*3);
        act_until=Date.now()+2400;
        say(pick(EAT_TALK));
    }else{
        act="talk";
        act_until=Date.now()+2000;
        say(pick(TALK));
    }
}

function start_ton()
{
    let c=document.getElementById("ton");
    if(typeof TonSprite=="undefined"){
        c.hidden=true;//sprite.js ない
        return;
    }
    ctx=c.getContext("2d");
    anims=TonSprite.build_anims();
    act=idle_act();
    c.addEventListener("click",poke);
    tick();
    setInterval(tick,450);
}


start_ton();
