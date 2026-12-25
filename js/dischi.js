// Dischi: come si leggono e come si disegna una copertina quando non c'è la foto.
{
const {str,hex,idFoto}=TG,INK='#382f31',RED='#cd1b0b',PAPER='#f4f1ea';
// ---------- copertine disegnate: le prime dieci a mano, le altre con uno dei motivi qui sotto
const MANO={
 d0:[PAPER,INK,(x,w)=>{x.fillStyle=INK;x.save();x.translate(w*.52,w*.52);x.rotate(.5);x.beginPath();x.ellipse(0,0,w*.36,w*.12,0,0,7);x.fill();x.fillRect(-w*.42,-w*.1,w*.12,w*.2);x.restore()}],
 d1:[RED,INK,(x,w)=>{x.fillStyle=INK;x.beginPath();x.ellipse(w/2,w*.52,w*.34,w*.17,0,0,7);x.fill();x.fillStyle=RED;x.beginPath();x.arc(w/2,w*.52,w*.12,0,7);x.fill();x.fillStyle=INK;x.beginPath();x.arc(w/2,w*.52,w*.05,0,7);x.fill()}],
 d2:['#4a3563','#e8dcc0',(x,w)=>{x.strokeStyle='#e8dcc0';x.lineWidth=w*.02;for(let i=0;i<5;i++){x.beginPath();x.arc(w*(.18+i*.16),w*.62,w*.07,Math.PI,0);x.lineTo(w*(.25+i*.16),w*.74);x.moveTo(w*(.11+i*.16),w*.62);x.lineTo(w*(.11+i*.16),w*.74);x.stroke()}x.fillStyle='#e8dcc0';x.fillRect(w*.08,w*.75,w*.84,w*.025);x.beginPath();x.moveTo(w*.08,w*.5);x.lineTo(w*.5,w*.32);x.lineTo(w*.92,w*.5);x.fill()}],
 d3:['#c9671d','#f7e3bd',(x,w)=>{x.fillStyle='#f0a848';x.beginPath();x.arc(w/2,w*.54,w*.27,0,7);x.fill();x.fillStyle='#7c2f12';x.beginPath();x.arc(w*.46,w*.49,w*.12,0,7);x.arc(w*.55,w*.62,w*.1,0,7);x.fill()}],
 d4:['#7f95a0',INK,(x,w)=>{x.fillStyle=INK;x.fillRect(w*.12,w*.55,w*.76,w*.22);for(const q of[.16,.32,.6,.76]){x.fillRect(w*q,w*.3,w*.08,w*.3)}x.fillStyle='#f0b7a8';x.beginPath();x.ellipse(w*.5,w*.36,w*.07,w*.04,0,0,7);x.fill()}],
 d5:['#e8662a',INK,(x,w)=>{x.fillStyle='#f6c04a';x.beginPath();x.arc(w/2,w*.7,w*.28,Math.PI,0);x.fill();x.fillStyle=INK;x.fillRect(0,w*.7,w,w*.06);x.fillRect(w*.72,w*.4,w*.02,w*.3);x.fillRect(w*.6,w*.34,w*.27,w*.13)}],
 d6:['#e4cf9f',INK,(x,w)=>{x.fillStyle=INK;for(let c=0;c<4;c++)for(let r=0;r<13;r++)x.fillRect(w*(.09+c*.21),w*(.34+r*.032),w*(.13+((r*7+c*3)%5)*.01),w*.012);x.fillStyle='#a53a25';x.fillRect(w*.3,w*.42,w*.39,w*.2)}],
 d7:['#d9d6cf',INK,(x,w)=>{x.strokeStyle=INK;x.lineWidth=w*.035;x.beginPath();x.arc(w/2,w*.54,w*.19,0,7);x.stroke();x.beginPath();x.moveTo(w/2,w*.54);x.lineTo(w/2,w*.41);x.moveTo(w/2,w*.54);x.lineTo(w*.59,w*.59);x.stroke()}],
 d8:['#e2b23c',INK,(x,w)=>{x.fillStyle=RED;x.beginPath();x[x.roundRect?'roundRect':'rect'](w*.14,w*.52,w*.72,w*.13,w*.05);x.fill();x.beginPath();x.moveTo(w*.32,w*.53);x.lineTo(w*.4,w*.42);x.lineTo(w*.62,w*.42);x.lineTo(w*.7,w*.53);x.fill();x.fillStyle=INK;for(const q of[.3,.7]){x.beginPath();x.arc(w*q,w*.66,w*.065,0,7);x.fill()}}],
 d9:['#f5efe0',RED,(x,w)=>{['#cd1b0b','#eda42a','#2f7f78'].forEach((c,i)=>{x.strokeStyle=c;x.lineWidth=w*.06;x.beginPath();x.arc(w*.5,w*.76,w*(.38-i*.075),Math.PI,0);x.stroke()});x.fillStyle='#4b2a1b';x.beginPath();x.arc(w*.5,w*.68,w*.1,0,7);x.fill()}]
};
const TINTE=[['#1f6f73','#f7d9b8'],['#e2b23c',INK],[RED,PAPER],['#23344f','#f0c95a'],['#d9d6cf',INK],['#b3532a','#fbe7c6'],['#3f4a2f','#e9d9a6'],['#e8a0a0','#5a1f2a'],['#6a3d5c','#f4d6c0'],['#f4f1ea',RED]];
const MOTIVI=[
 (x,w)=>{for(let i=0;i<6;i++){x.beginPath();x.arc(w/2,w*.54,w*(.05+i*.05),0,7);x.stroke()}},
 (x,w)=>{for(let i=0;i<9;i++)x.fillRect(w*(.1+i*.09),w*(.74-.07*(1+(i*5)%6)),w*.055,w*.07*(1+(i*5)%6))},
 (x,w)=>{for(let k=0;k<7;k++){x.beginPath();for(let i=0;i<=40;i++)x.lineTo(w*(.08+i*.021),w*(.34+k*.065+Math.sin(i*.35+k)*.022));x.stroke()}},
 (x,w)=>{x.beginPath();x.arc(w/2,w*.7,w*.27,Math.PI,0);x.fill();for(let i=0;i<4;i++)x.fillRect(w*.1,w*(.73+i*.035),w*.8,w*.012)},
 (x,w)=>{for(let i=0;i<5;i++)for(let k=0;k<3;k++){x.beginPath();x.arc(w*(.18+i*.16),w*(.4+k*.16),w*((i+k)%2?.06:.03),0,7);x.fill()}},
 (x,w)=>{for(let i=0;i<4;i++){x.beginPath();x.moveTo(w*(.08+i*.21),w*.76);x.lineTo(w*(.185+i*.21),w*(i%2?.36:.5));x.lineTo(w*(.29+i*.21),w*.76);x.fill()}},
 (x,w)=>{x.save();x.translate(w/2,w*.55);for(let i=0;i<14;i++){x.rotate(Math.PI/7);x.fillRect(w*.08,-w*.014,w*.18,w*.028)}x.restore()}];

const leggi=d=>{const m=MANO[d.id];return{id:String(d.id),artista:str(d.artista,80),titolo:str(d.titolo,120)||'Senza titolo',anno:Number.isInteger(d.anno)?d.anno:null,genere:str(d.genere,40),prezzo:d.prezzo===null||d.prezzo===undefined||!Number.isFinite(+d.prezzo)?null:+d.prezzo,
 vasca:d.vasca===true,disponibile:d.disponibile!==false,fondo:hex(d.fondo,m?m[0]:TINTE[0][0]),testo:hex(d.testo,m?m[1]:TINTE[0][1]),motivo:Number.isInteger(d.motivo)&&MOTIVI[d.motivo]?d.motivo:m?null:0,foto:idFoto(d.foto),creato:str(d.creato,40)}};
// disegna la copertina in un quadrato di lato w; con una foto usa quella
function copertina(x,w,d,ph){
 if(ph){x.drawImage(ph,0,0,w,w);return}
 x.fillStyle=d.fondo;x.fillRect(0,0,w,w);x.save();
 if(d.motivo===null&&MANO[d.id])MANO[d.id][2](x,w);else{x.fillStyle=x.strokeStyle=d.testo;x.lineWidth=w*.02;MOTIVI[d.motivo||0](x,w)}
 x.restore();x.fillStyle=d.testo;x.textAlign='left';x.textBaseline='top';TG.stringi(x,d.artista,w*.86,Math.round(w*.09));x.fillText(d.artista,w*.07,w*.06);TG.stringi(x,d.titolo,w*.86,Math.round(w*.075));x.textBaseline='alphabetic';x.fillText(d.titolo,w*.07,w*.945);
}
// i più recenti per primi: sono anche i primi della vasca
TG.dischi=TG.raccolta({tabella:'dischi',ordine:'creato.desc',leggi,ordina:(a,b)=>b.creato<a.creato?-1:b.creato>a.creato?1:0,esempi:()=>fetch('dischi.json').then(r=>r.json())});
Object.assign(TG,{copertina,TINTE,MOTIVI:MOTIVI.length,VASCA:40});
}
