//輪ゴムちゃん観察日記
const PER_PAGE=6;
const YOUBI=["日","月","火","水","木","金","土"];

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

let tweets=[];
let page=0;


function pick(r)
{
    return r[Math.floor(Math.random()*r.length)];
}

//日本時間で読む
function jst(d)
{
    let t=new Date(d.getTime()+9*60*60*1000);
    return {
        m:t.getUTCMonth()+1,
        day:t.getUTCDate(),
        w:YOUBI[t.getUTCDay()],
        hh:String(t.getUTCHours()).padStart(2,"0"),
        mm:String(t.getUTCMinutes()).padStart(2,"0"),
    };
}

async function load_tweets()
{
    let res=await fetch("data/tweets.json",{ cache:"no-cache" });
    if(res.ok==false){
        throw new Error("http "+res.status);
    }
    let r=await res.json();
    let now=Date.now();
    let list=[];
    for(let i=0;i<r.length;i++){
        let d=new Date(r[i].at);
        if(isNaN(d.getTime()) || !r[i].text){
            continue;//変なのはとばす
        }
        if(d.getTime()>now){
            continue;//未来はまだ
        }
        list.push({ d:d, text:String(r[i].text) });
    }
    list.sort((a,b)=>b.d-a.d);
    return list;
}//finished

function make_el(tag, cls, text)
{
    let el=document.createElement(tag);
    if(cls){
        el.className=cls;
    }
    if(text!=undefined){
        el.textContent=text;
    }
    return el;
}

function show_page()
{
    let box=document.getElementById("list");
    box.innerHTML="";
    let n=tweets.length;
    let pages=Math.max(1,Math.ceil(n/PER_PAGE));
    if(page>=pages){
        page=pages-1;
    }

    if(n==0){
        box.appendChild(make_el("p","msg","まだ何も書いていません。"));
    }

    let last_day="";
    for(let i=page*PER_PAGE;i<Math.min(n,(page+1)*PER_PAGE);i++){
        let t=jst(tweets[i].d);
        let day=t.m+"月"+t.day+"日（"+t.w+"）";
        if(day!=last_day){
            box.appendChild(make_el("h2","day",day));
            last_day=day;
        }
        let e=make_el("div","entry");
        e.appendChild(make_el("span","time",t.hh+":"+t.mm));
        e.appendChild(make_el("p","",tweets[i].text));
        box.appendChild(e);
    }

    document.getElementById("page_no").textContent="- "+(page+1)+" -";
    //新しいのが前
    document.getElementById("prev").disabled= page==0;
    document.getElementById("next").disabled= page>=pages-1;
    document.getElementById("count").textContent="これまでの記録："+n+"件";
}

function turn(k)
{
    page+=k;
    if(page<0){
        page=0;
    }
    show_page();
    document.querySelector(".right").scrollIntoView({ behavior:"smooth", block:"start" });
}


//ここからとんすけ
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


async function main()
{
    document.getElementById("prev").addEventListener("click",()=>turn(-1));
    document.getElementById("next").addEventListener("click",()=>turn(1));
    start_ton();
    try{
        tweets=await load_tweets();
    }catch(e){
        //console.log(e);
        document.getElementById("list").innerHTML="";
        document.getElementById("list").appendChild(make_el("p","msg","ノートが開けませんでした。"));
        return;
    }
    show_page();
}

main();
