// Render the portfolio's illustrative interfaces directly at UHD resolution.
import { createRequire } from 'node:module'
import { mkdir } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import * as icons from 'lucide-react'
import sharp from 'sharp'
import { projectsData } from '../src/data/portfolioData.js'
const require = createRequire(new URL('../node_modules/.reel-tools/render.cjs', import.meta.url))
const { createCanvas, loadImage } = require('@napi-rs/canvas')
const dir = 'public/studio/mockups'
await mkdir(dir,{recursive:true})
const canvas=createCanvas(3840,2160), c=canvas.getContext('2d')
c.scale(8/3,8/3)
const white='#ffffff', blue='#679dff', orange='#ff9858', violet='#a78bff'
const apps=[
 ['Forkline','Atlas / Production','#0b0f14','#121820','#222b37','#edf5ff','#97a7ba','#50e5b0','Folders GitBranch Workflow Plug Activity Shuffle'],
 ['DevOps Learn','Docker essentials','#101021','#1a1a31','#30304d','#f8f8ff','#b2b3ce','#ff9757','Sparkles Route Terminal FlaskConical ListChecks ChartColumn'],
 ['Expense Tracker','Personal account','#f3f5ef',white,'#dfe6dd','#142f26','#687970','#137358','ReceiptText Shapes Wallet Sparkles ShieldCheck RefreshCw'],
 ['University','Registrar office','#f1f4fa',white,'#dbe2ef','#142853','#647492','#2858c5','UserPlus GraduationCap Search FileText Database Users']
]
let bg,card,line,ink,muted,accent,light,project
const cache=new Map()
async function icon(name,x,y,size,color){
 const key=name+color
 if(!cache.has(key)){
  const svg=renderToStaticMarkup(createElement(icons[name],{size:128,color,strokeWidth:1.8}))
  cache.set(key,await loadImage(Buffer.from(svg)))
 }
 c.drawImage(cache.get(key),x,y,size,size)
}
function box(x,y,w,h,color=card,r=14,border){
 c.beginPath(); c.roundRect(x,y,w,h,r); c.fillStyle=color;c.fill()
 if(border){c.strokeStyle=border;c.lineWidth=1;c.stroke()}
}
function text(s,x,y,size=16,color=ink,bold=false,max=1400,font='Segoe UI'){
 c.font=(bold?'bold ':'')+size+'px "'+font+'"'
 c.fillStyle=color;c.textBaseline='middle'
 c.fillText(String(s),x,y,max)
}
function head(s,x,y,w=525){text(s,x,y,21,ink,true,w)}
function sub(s,x,y,w=540){text(s,x,y,15,muted,false,w)}
function pill(s,x,y,w,color=accent,solid=false){
 box(x,y,w,34,solid?color:color+'1b',8)
 text(s,x+13,y+16,14,solid?(light?white:bg):color,true,w-25)
}
function panel(x,y,w,h,title){
 box(x,y,w,h,card,16,line)
 if(title)head(title,x+24,y+35,w-48)
}
function bar(x,y,w,f,color=accent,h=9){
 box(x,y,w,h,line,h/2);box(x,y,w*f,h,color,h/2)
}
function stats(items){
 const w=1110/items.length-18
 items.forEach(([label,value,note],i)=>{
  const x=302+(w+18)*i
  panel(x,198,w,126);sub(label,x+20,224)
  text(value,x+20,261,31,ink,true,w-40)
  text(note,x+20,301,14,accent,true,w-40)
 })
}
function table(x,y,w,title,widths,rows,h=53){
 panel(x,y,w,111+(rows.length-1)*h,title)
 rows.forEach((row,i)=>{
  const top=y+64+(i?40+(i-1)*h:0)
  if(!i)box(x+1,top,w-2,40,bg,0)
  if(i>1)box(x+20,top,w-40,1,line,0)
  let a=x+24
  row.forEach((s,j)=>{
   const last=j===row.length-1
   const width=widths[j]||x+w-a-12
   text(s,a,top+(i?h/2:20),i?16:13,!i?muted:last?accent:j===0?ink:muted,!i||!j||last,width-15)
   a+=width
  })
 })
}
function fields(x,y,w,items){
 items.forEach(([label,value],i)=>{
  const top=y+91*i
  sub(label,x,top)
  box(x,top+18,w,48,bg,8,i===0?accent:line)
  text(value,x+15,top+41,17,ink,false,w-30)
 })
}
function list(x,y,w,title,items,h=75){
 panel(x,y,w,78+items.length*h,title)
 items.forEach(([a,b,d],i)=>{
  const top=y+68+i*h
  box(x+24,top,w-48,1,line,0)
  text(a,x+24,top+h*.34,17,ink,true,w-(d?155:48))
  sub(b,x+24,top+h*.69,w-50)
  if(d)text(d,x+w-116,top+h*.34,15,accent,true,98)
 })
}
function chart(x,y,w,h,title,values,labels,color=accent){
 panel(x,y,w,h,title)
 const base=y+h-48, step=(w-100)/(values.length-1)
 for(let i=0;i<5;i++)box(x+30,base-i*(h-132)/4,w-60,1,line,0)
 const pts=values.map((v,i)=>[x+50+i*step,base-v*(h-132)])
 c.beginPath();pts.forEach(([a,b])=>c.lineTo(a,b))
 c.strokeStyle=color;c.lineWidth=3;c.stroke()
 c.lineTo(x+w-50,base);c.lineTo(x+50,base)
 const g=c.createLinearGradient(0,y+80,0,base);g.addColorStop(0,color+'55');g.addColorStop(1,color+'00')
 c.fillStyle=g;c.fill()
 labels.forEach((s,i)=>sub(s,x+32+(w-105)*i/(labels.length-1),base+23))
}
function ring(x,y,r,parts,colors,number,label){
 let a=-Math.PI/2
 parts.forEach((f,i)=>{
  c.beginPath();c.arc(x,y,r,a+.015,a+Math.PI*2*f-.015)
  c.strokeStyle=colors[i];c.lineWidth=27;c.stroke();a+=Math.PI*2*f
 })
 c.textAlign='center';text(number,x,y-12,31,ink,true,r*1.65);sub(label,x,y+22);c.textAlign='left'
}
async function shell(n,i,title,desc,action){
 project=projectsData[n]; light=n>1
 const [brand,workspace,...theme]=apps[n]
 ;[bg,card,line,ink,muted,accent]=theme
 const side=n===3?'#11284e':n===2?'#12372e':card
 const mark=light?(n===2?'#cefb79':'#ffca69'):accent
 box(0,0,1440,810,bg,0);box(0,0,260,810,side,0)
 box(24,24,38,38,mark,11)
 await icon(['GitFork','CodeXml','Wallet','Landmark'][n],32,32,22,side)
 text(brand,74,42,22,white,true,175)
 box(20,94,220,49,'#ffffff0b',9,'#ffffff22')
 text(workspace,34,118,15,white,true,172);await icon('ChevronsUpDown',210,110,16,white)
 text(['WORKSPACE','CLASSROOM','FINANCE','ACADEMICS'][n],28,192,12,'#adbaca',true)
 for(const [j,[s]] of project.features.entries()){
  const top=220+j*54, col=i===j?mark:'#c3cedb'
  if(i===j)box(15,top,230,46,mark+'1d',10)
  await icon(theme[6].split(' ')[j],30,top+12,21,col)
  text(s,67,top+22,17,col,i===j)
 }
 box(24,706,212,1,'#ffffff22',0)
 box(24,738,40,40,mark,20);text('RL',34,757,15,side,true)
 text('Ram Lokesh',78,746,16,white,true);text(['Admin','Learner','Personal','Registrar'][n],78,769,14,'#b8c8d5')
 await icon('PanelLeft',302,24,21,muted)
 sub(workspace,342,34)
 await icon('ChevronRight',503,26,16,muted)
 text(project.features[i][0],535,34,15,ink,true)
 box(1090,16,246,37,card,9,line);await icon('Search',1103,26,17,muted);sub('Search',1132,34);sub('Ctrl K',1277,34)
 await icon('Bell',1364,24,21,muted);box(1379,23,7,7,accent,4)
 box(260,69,1180,1,line,0)
 text(title,302,117,35,ink,true,855,n===3?'Georgia':'Segoe UI');sub(desc,303,159,854)
 pill(action,1226,109,168,accent,true)
}

function fork(i){
 const people=[['Ram Lokesh','Owner · full access','Admin'],['Ira Rao','Manage deployments','Maintainer'],['Dev Kumar','View builds and health','Viewer']]
 const providers=[['Provider','Endpoint','Response','Last test','Status'],['Gitea','git.atlas.local','200 OK · 38 ms','Just now','Connected'],['Forgejo','code.atlas.local','200 OK · 51 ms','Just now','Connected'],['Jenkins','ci.atlas.local','200 OK · 94 ms','Just now','Connected'],['Prometheus','metrics.atlas.local','200 OK · 62 ms','Just now','Connected'],['Grafana','charts.atlas.local','200 OK · 80 ms','Just now','Connected'],['Nagios','ops.atlas.local','200 OK · 71 ms','Just now','Connected']]
 switch(i){
 case 0:
  panel(302,198,600,563,'Project settings')
  fields(328,286,547,[['Name','Atlas'],['Repository','Gitea   /   atlas   /   api'],['Default branch','main'],['Build integration','Jenkins   /   atlas-api']])
  pill('Save changes',328,682,140,accent,true)
  list(922,198,472,'Team access',people,88)
  list(922,558,472,'Connected services',[['6 integrations','Git, builds and infrastructure','Healthy']],124);break
 case 1:
  stats([['Commits','48','Last 7 days'],['Open pull requests','6','2 awaiting review'],['Repositories','2','Gitea + Forgejo']])
  table(302,348,1092,'Recent commits',[150,387,180,175],[['Commit','Message','Repository','Author','Time'],['91d7a4c','Add readiness probe','Gitea / api','Ira Rao','2 min ago'],['4ae681f','Fix pipeline badge spacing','Forgejo / web','Dev Kumar','18 min ago'],['59ea561','Merge feature/health into main','Gitea / api','Ram Lokesh','1 hour ago'],['f163de5','Update runtime image','Gitea / api','Ira Rao','2 hours ago'],['8c20afb','Add integration test fixtures','Forgejo / web','Dev Kumar','3 hours ago']],60);break
 case 2:
  panel(302,198,1092,184,'Jenkins   /   atlas-api    ·    Build #248')
  ;['Checkout','Compile','Unit tests','Docker image','Publish'].forEach((s,j)=>{
   const x=336+210*j
   if(j<4)box(x+31,293,180,2,accent,0)
   box(x,278,32,32,accent,16);text('✓',x+8,294,19,bg,true)
   text(s,x,340,16,ink,true);sub(['08s','41s','54s','32s','09s'][j],x+114,340)
  })
  table(302,401,1092,'Build history',[190,230,210,215],[['Run','Branch','Commit','Duration','Result'],['#248','main','91d7a4c','2m 24s','Passed'],['#247','feature/health','59ea561','2m 31s','Passed'],['#246','main','f163de5','2m 18s','Passed'],['#245','hotfix/cache','7254b1d','1m 05s','Stopped']],61);break
 case 3:
  table(302,198,1092,'Server-side connection tests',[190,300,210,154],providers,54)
  pill('6 of 6 verified',302,671,151)
  text('Connections are enabled only after a successful response from each provider.',477,687)
  sub('Test run  #913   /   Atlas production   /   14:32 UTC',303,739);break
 case 4:
  stats([['Request rate','1,204 /s','Prometheus'],['P95 latency','142 ms','Grafana'],['Service health','12 / 12','Nagios']])
  chart(302,345,662,411,'Prometheus   /   CPU usage (%)',[.25,.4,.3,.28,.44,.32,.41,.5,.45,.51,.9,.78,.48,.55,.51,.34,.31,.47,.36],['13:30','13:45','14:00','14:15','14:30'])
  list(984,345,410,'Alert history',[['CPU above 80%','api-02  ·  14:08','Resolved'],['Replica lag','db-01  ·  13:41','Resolved'],['Disk latency','cache-01  ·  11:50','Resolved']],111);break
 case 5:
  ;['Blue   /   Current','Green   /   Candidate'].forEach((s,j)=>{
   const x=302+j*556,col=j?accent:blue
   panel(x,198,536,269,s);pill(j?'Validated':'Serving',x+393,218,115,col)
   text(j?'v2.9.0':'v2.8.4',x+24,299,37,col,true)
   sub(j?'Build #248    ·    12 checks passed':'Build #243    ·    Ready for rollback',x+24,343)
   text(j?'0% traffic':'100% traffic',x+24,394,19,ink,true)
   if(j)box(x+24,426,488,10,line,5);else bar(x+24,426,488,1,col)
  })
  list(302,490,1092,'Proposed traffic switch', [['01   Route requests to green','Move 100% of production traffic to the tested candidate.','Planned'],['02   Keep blue available','Return to v2.8.4 if post-release checks fail.','Planned']],94)
 }
}
function learn(i){
 const lessons=[['01   Images and containers','Reading   ·   8 min','Complete'],['02   Build an image','Guided lab   ·   16 min','Complete'],['03   Publish a port','Terminal   ·   10 min','Current'],['04   Container networks','Guided lab   ·   20 min','Up next'],['05   Docker review','Quiz   ·   10 questions','Locked']]
 const command='docker run -d -p 8080:80 nginx'
 function editor(title,lines,w=640){
  panel(302,198,w,559,title)
  box(319,263,w-34,425,'#090b17',10)
  lines.forEach((s,j)=>text(s,341,297+j*36,17,[accent,ink,'#7ee5c4',violet][j%4],false,w-74,'Consolas'))
  sub('Docker   /   Practice environment',328,722)
 }
 switch(i){
 case 0:
  panel(302,198,562,555,'03   /   Publish a port')
  text('Connect to your container',328,304,28,ink,true)
  sub('Map a port on your host to the web server inside Docker.',328,352)
  box(328,393,506,66,bg,9);text(command,349,425,18,accent,false,481,'Consolas')
  ;['Host   :8080','Container   :80'].forEach((s,j)=>{
   box(328+j*291,510,215,80,line,10);head(s,351+j*291,550,177)
  })
  text('→',563,546,31,accent);pill('Try in terminal',328,669,157,accent,true)
  panel(884,198,510,555,'AI tutor   /   Lesson context')
  box(988,282,382,68,line,14);text('Why are there two port numbers?',1006,315,17)
  text('✦   Tutor',910,396,17,accent,true)
  ;['8080 is the port on your computer. Docker','forwards requests to port 80 in the container.','','Open localhost:8080 to see the nginx page.'].forEach((s,j)=>text(s,910,437+j*29,17))
  fields(909,646,458,[['Follow up','Ask about this lesson…']]);break
 case 1:
  list(302,198,661,'Module 02   /   Docker essentials',lessons,95)
  panel(983,198,411,553,'Learning path')
  ring(1188,408,111,[.4,.6],[accent,line],'2 / 5','Lessons complete')
  head('Next   /   Publish a port',1011,599)
  sub('Terminal exercise    ·    10 minutes',1011,637)
  pill('Resume lesson',1011,681,164,accent,true);break
 case 2:
  editor('Terminal    +     /     bash',['$ '+command,'ed486cb8d211d44b93e0f602b7bb118f','',' $ docker ps','CONTAINER ID    IMAGE     PORTS','ed486cb8d211    nginx     0.0.0.0:8080->80/tcp','',' $ curl -I localhost:8080','HTTP/1.1 200 OK','Server: nginx','',' $ ▍'],690)
  list(1012,198,382,'Command guide',[['docker run','Create and start a container.'],['-d','Run in the background.'],['-p 8080:80','Forward host port 8080 to port 80.'],['nginx','Use the official nginx image.']],119);break
 case 3:
  editor('Dockerfile      /      compose.yaml',['FROM node:22-alpine','WORKDIR /app','COPY package*.json ./','RUN npm ci --omit=dev','COPY . .','EXPOSE 8080','CMD ["node", "server.js"]','','# Build and test','$ docker build -t atlas .','Successfully tagged atlas:latest'])
  list(961,198,433,'Lab objectives',[['Choose a base image','Use Node.js on Alpine.','Passed'],['Install dependencies','Copy the lock file before npm ci.','Passed'],['Expose the service','Listen on port 8080.','Passed'],['Run the container','Check /health in the terminal.','Next']],97)
  pill('Run checks',985,695,141,accent,true);break
 case 4:
  panel(302,198,680,551,'Question 04   /   10');bar(327,271,626,.4)
  head('Which flag publishes a container port?',327,333)
  ;['A     --name','B     -p','C     -v','D     --rm'].forEach((s,j)=>{
   box(328,385+j*72,625,56,j===1?accent+'20':bg,10,j===1?accent:line)
   text(s,349,412+j*72,18,j===1?accent:ink,true)
  })
  pill('Correct answer',328,691,158,accent)
  list(1002,198,392,'Viva practice',[['Explain port mapping','How does a request reach nginx?'],['Compare flags','How is -p different from -P?'],['Troubleshoot','What if the host port is in use?']],125)
  pill('Start viva',1026,689,133,accent,true);break
 case 5:
  stats([['Lessons completed','12 / 30','40% of the course'],['Average score','90%','3 quizzes taken'],['Lab time','3h 25m','Across 5 sessions']])
  chart(302,346,563,407,'Study time   /   minutes per day',[.2,.6,.25,.35,.88,.6,.73],['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],violet)
  table(885,346,509,'Quiz results',[228,112],[['Topic','Score','Result'],['Git basics','9 / 10','Passed'],['Linux shell','8 / 10','Passed'],['CI workflows','10 / 10','Passed']],58)
  bar(910,679,452,.4);sub('Docker essentials   ·   2 of 5 complete',910,718)
 }
}

function money(i){
 const payments=[['Merchant','Category','Date','Amount'],['Blue Tokai','Food','18 Dec','₹240'],['Metro card','Travel','17 Dec','₹500'],['BigBasket','Groceries','16 Dec','₹1,260'],['Electricity','Utilities','15 Dec','₹980'],['Bookshop','Other','14 Dec','₹350']]
 const cats=['Groceries','Food','Travel','Utilities','Other'],values=['6,300','4,500','3,600','2,700','900'],colors=[accent,'#86ba5c','#f0ae47','#8b83dc','#69bdd0']
 switch(i){
 case 0:
  panel(302,198,438,560,'New transaction')
  fields(327,284,388,[['Amount   /   INR','₹240.00'],['Merchant','Blue Tokai'],['Category','Food'],['Date','18 December 2026']])
  pill('Save expense',327,677,148,accent,true)
  panel(760,198,634,137,'December spending')
  text('₹18,000',784,284,35,ink,true);pill('Includes ₹240 just added',1030,267,213)
  table(760,353,634,'Recent transactions',[168,138,124],payments,58);break
 case 1:
  panel(302,198,517,553,'Spending by category')
  ring(558,469,170,[.35,.25,.2,.15,.05],colors,'₹18,000','December total')
  sub('5 categories    /    1 – 18 December',432,701)
  panel(839,198,555,553,'Category breakdown')
  cats.forEach((s,j)=>{
   const y=298+j*91
   box(867,y-7,14,14,colors[j],5);text(s,896,y,17,ink,true)
   text('₹'+values[j],1150,y,17,ink,true);sub([35,25,20,15,5][j]+'%',1301,y)
   bar(867,y+28,489,[.35,.25,.2,.15,.05][j],colors[j])
  });break
 case 2:
  stats([['Monthly budget','₹24,000','December 2026'],['Spent','₹18,000','75% used'],['Available','₹6,000','13 days remaining']])
  panel(302,346,682,415,'Budget by category')
  cats.forEach((s,j)=>{
   const y=428+j*68
   text(s,326,y,17,ink,true);sub('₹'+values[j]+'   /   ₹'+['8,000','5,000','4,500','4,000','2,500'][j],744,y)
   bar(326,y+23,624,[.7875,.9,.8,.675,.36][j],j===1?'#dc793b':accent)
  })
  list(1004,346,390,'Budget insights',[['Food is near its limit','₹500 left for the rest of the month.'],['Daily allowance','Keep daily costs below ₹461.'],['Travel','₹900 remains for commuting.']],111);break
 case 3:
  stats([['December to date','₹18,000','1 – 18 December'],['Previous period','₹15,000','1 – 18 November'],['Change','+20%','₹3,000 more than last month']])
  chart(302,345,647,412,'December   /   Cumulative spending (₹)',[.04,.11,.15,.16,.19,.22,.35,.38,.44,.46,.49,.56,.6,.68,.73,.82,.88,.9],['1 Dec','5 Dec','9 Dec','13 Dec','18 Dec'])
  list(969,345,425,'AI spending insights',[['Dining is up 25%','Food rose from ₹3,600 to ₹4,500.'],['Largest category','Groceries account for 35% of spending.'],['Try a weekly cap','Set aside ₹1,000 a week for dining.']],111);break
 case 4:
  panel(302,198,510,554,'Account protection')
  ring(557,415,118,[1],[accent],'Active','JWT session')
  head('Personal ledger only',331,607)
  sub('Requests must carry a valid signed token.',331,650)
  pill('Sign out',331,690,107)
  list(832,198,562,'Access checks',[['Account owner','Ram Lokesh   /   Personal account','Verified'],['GET   /   expenses','Only records for this account are returned.','Allowed'],['Missing token','Requests without a session are rejected.','401'],['Token visibility','Sensitive token values are hidden.','Protected']],117);break
 case 5:
  table(302,198,701,'Desktop   /   Personal ledger',[192,155,135],payments,65)
  pill('Synced just now',302,664,157);sub('MongoDB Atlas    /    5 latest transactions',485,681)
  box(1060,196,305,563,ink,38);box(1068,204,289,547,card,32)
  box(1168,215,90,19,ink,12);sub('December spending',1091,282)
  text('₹18,000',1091,329,34,ink,true);bar(1091,375,241,.75)
  payments.slice(1).forEach(([s,t,,amount],j)=>{
   text(s,1091,428+j*62,16,ink,true);sub(t,1091,450+j*62)
   text(amount,1262,429+j*62,16,accent,true)
  })
 }
}
function uni(i){
 const student=[['Student ID','CS-2026-0142'],['Full name','Ananya Rao'],['Programme','B.Tech   /   Computer Science'],['Semester','01   ·   2026–27']]
 const courses=[['Code','Course','Credits','Score','Grade'],['CS101','Programming in C++','4','92 / 100','A+'],['MA101','Discrete mathematics','4','85 / 100','A'],['CS102','Computer systems','3','81 / 100','A'],['HS101','Communication','2','78 / 100','B+'],['CS103','Programming lab','2','96 / 100','A+']]
 const info=[['CS-2026-0142','Ananya Rao','Enrolled'],['Programme','B.Tech   /   Computer Science'],['Academic year','2026–27   /   Semester 01']]
 switch(i){
 case 0:
  panel(302,198,596,560,'Student information')
  fields(327,284,546,student);pill('Create record',327,682,148,accent,true)
  list(918,198,476,'Enrollment review',[['Student ID','No duplicate records found.','Unique'],['Programme','Computer Science    /    Full time','Valid'],['Semester','Year 1   /   Odd semester','Valid'],['Record status','Ready to save to the student register.','Draft']],119);break
 case 1:
  table(302,198,686,'Ananya Rao    /    Semester 01',[89,245,89,119],courses,69)
  panel(1008,198,386,456,'Edit result');fields(1032,286,338,[['Student ID',student[0][1]],['Course','CS101   /   Programming in C++'],['Score out of 100','92']])
  pill('Save grade',1032,583,130,accent,true)
  pill('5 courses    /    15 credits',302,692,217);break
 case 2:
  panel(302,198,1092,144,'Search by student ID')
  box(326,265,852,52,bg,8,accent);text('CS-2026-0142',350,291,19,ink,true)
  pill('Find record',1200,273,145,accent,true)
  table(302,368,1092,'1 matching student',[217,226,265,156],[['Student ID','Name','Programme','Semester','Status'],['CS-2026-0142','Ananya Rao','Computer Science','01','Enrolled']],72)
  panel(302,578,1092,175,'Index lookup   /   O(log N)')
  ;['CS-2026-0128','CS-2026-0192','CS-2026-0160','CS-2026-0144','…','CS-2026-0142'].forEach((s,j)=>{
   const x=325+j*179
   pill(s,x,669,143,accent,j===5)
   if(j<5)text('→',x+150,685,19)
  });break
 case 3:
  panel(302,198,1092,560)
  text('Semester grade report',336,244,30,ink,true,530,'Georgia')
  sub('Faculty of Engineering     /     Computer Science     /     2026–27',337,286)
  pill('Generated from records',1152,230,213)
  text('Ananya Rao      ·      CS-2026-0142      ·      Semester 01',337,341,18,ink,true)
  courses.forEach((row,j)=>{
   box(336,374+j*50,1019,1,line,0)
   row.forEach((s,k)=>text(s,[340,502,938,1095,1265][k],399+j*50,16,j?ink:muted,!j||k===4))
  })
  pill('15 credits earned',336,694,175);head('Result     Passed',1160,714);break
 case 4:
  stats([['File','records.dat','Binary format'],['Student records','256','256 read successfully'],['Last saved','14:32','18 December 2026']])
  table(302,345,660,'Session history',[140,191,153],[['Session','Operation','Records','Result'],['#028','Load file','256','Success'],['#027','Save file','256','Success'],['#027','Load file','255','Success'],['#026','Save file','255','Success']],71)
  list(982,345,412,'C++ file streams',[['Write   /   ofstream','Save the register in binary mode.'],['Read   /   ifstream','Restore stored records on startup.'],['Integrity check','256 records restored after restart.']],111);break
 case 5:
  list(302,198,406,'Student profile',info,103)
  panel(302,604,406,152,'Linked data')
  sub('1 student    /    5 course results',328,686)
  pill('15 credits',328,709,115)
  table(728,198,666,'Academic records',[84,234,83,119],courses,66)
  sub('All results linked to student CS-2026-0142',731,696)
 }
}

const screens=[
 [['Project settings','Manage team'],['Repository activity','Sync repositories'],['Build pipelines','Open Jenkins'],['Connection checks','Test all providers'],['Monitoring','Last 60 minutes'],['Blue / green release','Planned feature']],
 [['Lesson assistant','AI tutor v2'],['Learning path','All modules'],['Terminal playground','Reset terminal'],['Container lab','View instructions'],['Docker quiz','Next question'],['My progress','This week']],
 [['Log an expense','December 2026'],['Categories','This month'],['Monthly budget','Edit budget'],['Spending trends','December 2026'],['Privacy and access','Session details'],['Ledger sync','Refresh ledger']],
 [['Student enrollment','New student'],['Grade entry','Semester 01'],['Student search','Search by ID'],['Grade reports','Print report'],['Record storage','Save records'],['Student records','Edit student']]
]
async function save(path){
 await sharp(canvas.data(),{raw:{width:3840,height:2160,channels:4}}).webp({quality:94,smartSubsample:true}).toFile(path)
}
for(const [n,features] of screens.entries()){
 const base=dir+'/'+['forkline','devops','expenses','university'][n]
 for(const [i,[title,action]] of features.entries()){
  await shell(n,i,title,projectsData[n].features[i][1],action)
  ;[fork,learn,money,uni][n](i)
  await save(base+'-'+(i+1)+'.webp')
 }
 const grad=c.createRadialGradient(1000,390,30,900,440,1020)
 grad.addColorStop(0,project.color);grad.addColorStop(.62,['#124a46','#6b302d','#395235','#503666'][n]);grad.addColorStop(1,'#080a12')
 box(0,0,1440,810,grad,0)
 for(const [idx,x,y,w,angle] of [[3,-91,393,800,-.12],[6,997,73,690,.17],[[5,1,2,4][n],445,163,897,-.075]]){
  const img=await loadImage(await sharp(base+'-'+idx+'.webp').png().toBuffer())
  c.save();c.translate(x,y);c.rotate(angle)
  c.shadowColor='#030614a8';c.shadowBlur=100;c.shadowOffsetY=48
  box(-3,-3,w+6,w*9/16+6,'#ffffff55',15)
  c.shadowColor='transparent';c.beginPath();c.roundRect(0,0,w,w*9/16,13);c.clip()
  c.drawImage(img,0,0,w,w*9/16);c.restore()
 }
 await save(base+'.webp')
 console.log('Rendered',base)
}

