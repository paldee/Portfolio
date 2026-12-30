// เรื่องของแต่ละงาน — ทุกตัวเลขมาจาก material/FACTS.md, README ของ repo หรือรายงานตัวจริง
export type L = [th: string, en: string];
export type Media =
  | { t: 'img'; src: string; f?: [number, number, number, number]; alt: L; bg?: string }
  | { t: 'race'; rows: { k: L; v: number; label: string; note?: L }[]; max: number }
  | { t: 'bars'; rows: { k: string; v: number; hi?: 1 | 2 }[]; unit: [string, string] }
  | { t: 'dots'; groups: { n: number; lit: number; cap: L }[]; odd?: boolean }
  | { t: 'big'; n: string; cap: L };
export interface Beat { h: L; p: L; m: Media }
export interface Story {
  slug: string; name: string; what: L; tracks: ('de' | 'ds' | 'da')[]; year: string;
  jacket: { img: string; pos?: string };
  head: L; lede: L; who: L; tools: string;
  /** ชั้นแรก: 3 บรรทัดที่ทุกคนเห็น */ quick: { problem: L; me: L; result: L };
  /** ชั้นลึก: เปิดอ่านเมื่ออยากรู้ */ how: { h: L; p: L }[];
  link: { label: string; url: string };
  beats: Beat[];
}
const v = (f: string) => `/media/v2/${f}.webp`;

export const STORIES: Story[] = [
  {
    slug: 'agrichain', name: 'AgriChain', what: ['คลังข้อมูลเกษตรบน AWS', 'A farm data warehouse on AWS'], tracks: ['de'], year: '2026',
    jacket: { img: v('agrichain-starschema'), pos: '50% 40%' },
    head: ['คลังข้อมูลเกษตร ที่⁠โหลดตัวเองได้ แค่⁠ลากไฟล์ไปวาง', 'A farm data warehouse that loads itself. Just drop a file in.'],
    lede: ['ข้อมูลเก็บเกี่ยว ขาย ขนส่ง อยู่กันคนละไฟล์ งานนี้พามารวมในคลังเดียวบน AWS แล้วเปิดให้ดูเป็นกราฟ หรือพิมพ์ถามเป็นภาษาไทยก็ได้', 'Harvest, sales and shipment data lived in separate files. We brought them into one warehouse on AWS, then opened it up as charts and plain Thai questions.'],
    who: ['ทีม 6 คน เราเป็นหัวหน้าทีม', 'Team of 6. I led it.'],
    tools: 'Amazon Redshift, S3, EventBridge, Step Functions, Lambda, CloudFormation, Python',
    quick: { problem: ["ข้อมูลเก็บเกี่ยว ขาย ขนส่ง อยู่กันคนละไฟล์", "Harvest, sales and shipping data sat in separate files."], me: ["นำทีม 6 คน ออกแบบคลังข้อมูลและท่อที่โหลดไฟล์ใหม่เอง", "Led a team of 6 on the warehouse and the pipeline that loads new files."], result: ["โหลดเองกว่า 170,000 แถว ค่าคลาวด์ทั้งงาน $2.45", "Over 170,000 rows loaded, for $2.45 of AWS in total."] },
    how: [
      { h: ["วางไฟล์ แล้วไปชงกาแฟได้", "Drop the file, go make coffee"], p: ["พอไฟล์ถึง S3 ระบบปลุกกันเองเป็นทอดๆ จนเข้า Redshift", "Once it lands in S3, each step wakes the next, all the way to Redshift."] },
      { h: ["ข้อมูลเปลี่ยน อดีตไม่หาย", "Data changes, history stays"], p: ["อันไหนทับได้ก็ทับ อันไหนต้องย้อนดูก็เก็บไว้ เลยใช้ SCD ครบ 3 แบบ", "Overwrite what can go, keep what we may look back at. That took three types of SCD."] },
      { h: ["AI ก็ต้องโดนตรวจ", "Even the AI gets checked"], p: ["SQL ที่ AI เขียน ต้องผ่านด่านก่อนแตะคลังจริง", "AI-written SQL passes a guard before it touches the warehouse."] },
      { h: ["พังก็สร้างใหม่ได้", "Break it, rebuild it"], p: ["ของ 36 ชิ้นบน AWS อยู่ในไฟล์เดียว รันซ้ำก็กลับมา", "All 36 AWS pieces live in one file. Run it again and they are back."] },
    ],
    link: { label: 'GitHub', url: 'https://github.com/paldee/CLOUD' },
    beats: [
      { h: ['ที่เหลือวิ่งเอง', 'The rest runs on its own'], p: ["วางไฟล์แล้วไม่มีใครต้องกดรันต่อ", "Drop the file. Nobody presses run."], m: { t: 'img', src: v('agrichain-arch'), f: [0.6, 0.14, 0.4, 0.74], alt: ['เส้นทางข้อมูลจาก S3 ไป Lambda', 'Data path from S3 to Lambda'], bg: '#ffffff' } },
      { h: ['ทุกอย่างลงคลังเดียวกัน', 'Everything lands in one place'], p: ["คลังอยู่ในวงส่วนตัว เข้าได้ทางเว็บทางเดียว", "The warehouse is private. The web app is the only way in."], m: { t: 'img', src: v('agrichain-arch'), f: [0.03, 0.44, 0.6, 0.53], alt: ['Redshift และ Lambda ใน private subnet', 'Redshift and Lambda in private subnets'], bg: '#ffffff' } },
      { h: ['วางตารางให้จำอดีตได้', 'Tables that remember'], p: ["4 ตารางเหตุการณ์ ล้อมด้วยตารางรายละเอียด 5 ตาราง", "Four fact tables, five dimensions."], m: { t: 'img', src: v('agrichain-starschema'), alt: ['Star schema ของ AgriChain', 'AgriChain star schema'], bg: '#f3f0e6' } },
      { h: ['เปิดมาก็อ่านตัวเลขได้เลย', 'Open it and read the numbers'], p: ["แต่ละบทบาทเห็นไม่เท่ากัน", "What you see depends on your role."], m: { t: 'img', src: v('agrichain-dashboard'), f: [0.16, 0.02, 0.84, 0.98], alt: ['แดชบอร์ด AgriChain', 'AgriChain dashboard'], bg: '#f6f1e4' } },
      { h: ['หรือพิมพ์ถามเอาก็ได้', 'Or just ask'], p: ["ถามภาษาไทย แล้วเปิดดู SQL ที่ใช้ได้", "Ask in Thai, then check the SQL it used."], m: { t: 'img', src: v('agrichain-sql'), f: [0.2, 0.5, 0.78, 0.42], alt: ['ผู้ช่วย AI พร้อมคำสั่ง SQL', 'AI assistant with its SQL'], bg: '#fbf8ef' } },
      { h: ['บิลค่าคลาวด์ทั้งงาน', 'The whole cloud bill'], p: ["ระบบ 36 ชิ้น สร้างจากไฟล์เดียว", "36 resources from one template."], m: { t: 'big', n: '$2.45', cap: ['ค่าใช้จ่ายจริงบน AWS', 'actual AWS cost'] } },
    ],
  },
  {
    slug: 'agentic-bi', name: 'Agentic BI', what: ['พิมพ์ถามยอดขาย AI เขียน SQL ให้', 'Ask about sales, AI writes the SQL'], tracks: ['de', 'da'], year: '2026',
    jacket: { img: v('bi-ui'), pos: '80% 60%' },
    head: ['พิมพ์ถามเป็นภาษา⁠คน ได้ตาราง กราฟ และคำอธิบายกลับมา', 'Ask in plain words. Get a table, a chart and an explanation.'],
    lede: ['ฝ่ายขายอยากรู้ตัวเลขเดี๋ยวนี้ แต่เขียน SQL ไม่เป็น งานนี้เลยให้ AI เขียนแทน เวอร์ชันแรกทำได้ แต่ช้าและตอบผิดเยอะ เรื่องหลังจากนั้นคือการรื้อ', 'Sales wanted numbers now but could not write SQL, so we let an AI write it. The first version worked, slowly, and was often wrong. The rest is the story of taking it apart.'],
    who: ["ทีม 7 คน เราทำโมเดลเบื้องหลัง", "Team of 7. I did the model behind it."],
    tools: 'Python, Gemini, Google ADK, MS SQL Server, Gradio, Altair',
    quick: { problem: ["ฝ่ายขายอยากได้ตัวเลขตอนนี้ แต่เขียน SQL ไม่เป็น", "Sales needs numbers now but does not write SQL."], me: ["ทำโมเดลเบื้องหลังที่แปลงคำถามเป็น SQL ส่วนหน้าเว็บไม่ใช่งานเรา", "Built the model side that turns questions into SQL. The web page was not mine."], result: ["จาก 32 เหลือ 14 วินาที ตอบถูกจาก 2 เป็น 10 ใน 10 ข้อ", "32 seconds down to 14, and from 2 to 10 right out of 10."] },
    how: [
      { h: ["รอบแรก แก้ผิดจุด", "First try, wrong fix"], p: ["ตัดตัวจัดตารางออก เร็วขึ้นนิดเดียว และยังถูกแค่ 2 จาก 10", "We cut the formatting agent. Slightly faster, still 2 out of 10."] },
      { h: ["ตัวร้ายคือ prompt", "The prompt did it"], p: ["เขียนใหม่รอบเดียว ถูก 10 จาก 10", "One rewrite later: 10 out of 10."] },
      { h: ["ไม่ต้องใช้ AI ก็ไม่ใช้", "No AI where none is needed"], p: ["ให้ Python รัน SQL กับวาดกราฟง่ายๆ เรียก LLM น้อยลงถึง 75%", "Python runs the SQL and draws simple charts. Up to 75% fewer LLM calls."] },
      { h: ["แต่อย่าเพิ่งเชื่อหมด", "Do not trust it yet"], p: ["ลองไปแค่ 10 คำถาม ข้อที่ 11 จะรอดไหมยังไม่รู้", "It was tested on 10 questions. Nobody knows about number 11."] },
    ],
    link: { label: 'GitHub', url: 'https://github.com/paldee/Agentic-MIS' },
    beats: [],
  },
  {
    slug: 'shabu-pos', name: 'Shabu POS', what: ['ระบบสั่งอาหารและคิดเงินร้านชาบู', 'Ordering and billing for a shabu restaurant'], tracks: ['de'], year: '2025',
    jacket: { img: v('shabu-menu'), pos: '50% 45%' },
    head: ['ระบบร้านชาบู ตามโต๊ะ 8 ไปดูตั้งแต่สั่งจนจ่าย', 'A shabu restaurant system. Follow table 8 from order to bill.'],
    lede: ['ร้านหนึ่งร้านมีคนใช้ระบบ 4 แบบ ลูกค้า ครัว พนักงานเสิร์ฟ แคชเชียร์ แต่ละคนเห็นคนละหน้าจอ ทั้งหมดต้องพูดเรื่องเดียวกัน', 'One restaurant, four kinds of users: diners, kitchen, floor staff, cashier. Each sees a different screen, and they all have to agree.'],
    who: ['งานทีม 5 คน เราดูเรื่องวิเคราะห์ระบบ หลังบ้าน และฐานข้อมูล', 'Team of 5. I handled system analysis, backend and database.'],
    tools: 'Node.js, SQLite, EJS',
    quick: { problem: ["ลูกค้า ครัว พนักงานเสิร์ฟ แคชเชียร์ ต้องเห็นออเดอร์ตรงกัน", "Diners, kitchen, floor and cashier must all see the same order."], me: ["วิเคราะห์ระบบ เขียนหลังบ้าน และออกแบบฐานข้อมูล ในทีม 5 คน", "System analysis, backend and database design, in a team of 5."], result: ["สั่งจากโต๊ะครั้งเดียว ไปถึงครัวและบิลครบทั้ง 4 หน้าจอ", "Order once at the table and all four screens follow, down to the bill."] },
    how: [
      { h: ["เริ่มจากคน 4 แบบ", "Start with four people"], p: ["ลูกค้า ครัว เสิร์ฟ แคชเชียร์ ทำอะไรบ้าง รู้ก่อนแล้วค่อยวาดจอ", "Diner, cook, server, cashier. Know what each does, then draw screens."] },
      { h: ["หมูเสร็จก่อน ก็เสิร์ฟก่อน", "Pork is ready? Serve it"], p: ["แต่ละจานมีสถานะของตัวเอง ไม่ต้องรอทั้งโต๊ะ", "Every dish has its own status, so nothing waits for the whole table."] },
      { h: ["เผ็ดไทย บวก 15 บาท", "Spicy Thai, plus 15 baht"], p: ["ตัวเลือกมีตารางของตัวเอง เพิ่มซุปใหม่ไม่ต้องรื้อเมนู", "Options have their own table, so a new broth does not touch the menu."] },
    ],
    link: { label: 'GitHub', url: 'https://github.com/paldee/WebPro-Shabu' },
    beats: [],
  },
  {
    slug: 'blue-sentinel', name: 'Blue Sentinel', what: ['หาเรือต้องสงสัยจากข้อมูลทะเล', 'Spotting suspicious ships in ocean data'], tracks: ['ds', 'de'], year: '2026',
    jacket: { img: v('ocean-2'), pos: '30% 90%' },
    head: ['ตามหาเรือที่ตั้งใจปิดสัญญาณกลางทะเล', 'Finding the ships that switch themselves off'],
    lede: ['เรือที่ทำประมงผิดกฎหมายมักปิด AIS ให้หายไปจากแผนที่ งานนี้ลองดูว่า ถ้าเอาข้อมูลเรือมาวางทับข้อมูลทะเล จะเดาออกไหมว่าลำไหนน่าสงสัย โจทย์นี้หน่วยงานสมมติ แต่ปัญหามีอยู่จริง', 'Illegal fishing vessels often turn off AIS and vanish from the map. If you lay ship tracks over ocean data, can you tell which ones to worry about? The agency in this brief is fictional. The problem is not.'],
    who: ["ทำคนเดียว", "Solo"],
    tools: 'Python, Pandas, Scikit-learn, XGBoost',
    quick: { problem: ["เรือประมงผิดกฎหมายมักปิดสัญญาณให้หายไปจากแผนที่", "Illegal fishing boats often switch off their signal and vanish."], me: ["ทำคนเดียว ตั้งแต่รวมข้อมูล 4 แหล่งจนถึงเทียบโมเดล 3 แบบ", "Solo, from joining four data sources to comparing three models."], result: ["เรือต้องสงสัย 100 ลำ จับได้ 78 แต่ยังเตือนผิดเกือบครึ่ง", "Catches 78 of 100 suspicious cases, but almost half the alerts are wrong."] },
    how: [
      { h: ["ข้อมูล 4 แหล่ง ต่อกันไม่ติด", "Four sources, no fit"], p: ["แผนที่น้ำกับสัญญาณเรือใช้กริดคนละแบบ ต้องจูนให้ตรงก่อน", "Sea maps and ship signals used different grids. They had to be lined up first."] },
      { h: ["ห้ามแอบดูอนาคต", "No peeking ahead"], p: ["เม.ย. กับ พ.ย. ไม่มีเรือต้องสงสัยเลย เลยให้โมเดลเรียนตามลำดับเวลา", "April and November had no suspects at all, so the model learns in time order."] },
      { h: ["เตือนเกิน ดีกว่าปล่อยหลุด", "Better loud than late"], p: ["ตัวต้องสงสัยมีไม่ถึง 1 ใน 10 เลยสั่งให้โมเดลใส่ใจกลุ่มนี้เป็นพิเศษ", "Under 1 in 10 are suspects, so the model is told to care about them more."] },
      { h: ["หน่วยงานนี้ไม่มีจริง", "The agency is made up"], p: ["โจทย์เป็นเรื่องสมมติ โมเดลยังไม่เคยจับเรือจริง", "The brief is fictional. This model has never caught a real ship."] },
    ],
    link: { label: 'GitHub', url: 'https://github.com/paldee/Datascience-Ocean-ETL' },
    beats: [],
  },
  {
    slug: 'ocr-course', name: 'Jingjok-Thorius', what: ['ถามตอบเล่มหลักสูตร บอกเลขหน้า', 'Q&A over curriculum books, with page numbers'], tracks: ['ds', 'de'], year: '2026',
    jacket: { img: v('ocr-screenshot'), pos: '50% 0%' },
    head: ['ถามเรื่องหลักสูตรได้เลย ไม่ต้องเปิดเล่มสามพันกว่าหน้า', 'Ask about your degree. Skip the 3,689 pages.'],
    lede: ['วิชานี้ต้องผ่านอะไรก่อน ปีสองลงได้ไหม คำตอบอยู่ในเล่มหลักสูตรของคณะ 14 เล่ม น้องจิ้งจกอ่านมาให้หมดแล้ว และบอกด้วยว่าเจอที่หน้าไหน', 'What do I need before this course? Can I take it in year two? The answers sit in 14 curriculum books. This gecko has read them all, and will tell you which page.'],
    who: ['วิชา Intelligent System Development', 'Intelligent System Development course'],
    tools: 'Python, PyMuPDF, Tesseract, SQLite, bge-m3, Typhoon LLM',
    quick: { problem: ["อยากรู้เรื่องวิชาเดียว ต้องเปิดหาในเล่มหลักสูตร 3,689 หน้า", "One question about a course means digging through 3,689 pages."], me: ["แปลงหลักสูตร 14 เล่มเป็นฐานข้อมูลที่ถามได้ และบอกเลขหน้าที่มา", "Turned 14 curriculum books into a database you can ask, with page references."], result: ["ลองถาม 1,240 ข้อ ถูกครบ 1,235 ข้อ", "1,235 of 1,240 test questions fully right."] },
    how: [
      { h: ["ถามง่าย ไม่ต้องปลุก AI", "Easy question? Let AI sleep"], p: ["คำตอบอยู่ในตารางก็ดึงมาเลย 0.2 วินาที", "If it is in a table, just fetch it. 0.2 seconds."] },
      { h: ["อ่านเฉพาะหน้าที่ต้องอ่าน", "Read only what needs reading"], p: ["ทั้งหมด 3,689 หน้า ใช้ OCR จริงแค่ 950", "Of 3,689 pages, only 950 needed OCR."] },
      { h: ["ลบโค้ดทิ้ง 7,691 บรรทัด", "7,691 lines, deleted"], p: ["เคยทำไว้ซับซ้อนกว่านี้ สุดท้ายวิธีง่ายคือตัวที่ใช้จริง", "It used to be fancier. The simple way is what actually ran."] },
      { h: ["ยังบอกหน้าเกินมาบ้าง", "Still cites extra pages"], p: ["หน้าที่อ้างตรงจริงราว 6 ใน 10", "About 6 in 10 cited pages are the right ones."] },
    ],
    link: { label: 'GitHub', url: 'https://github.com/Paldee/OCR-Course' },
    beats: [],
  },
  {
    slug: 'competitor-sales', name: 'Competitor Sales', what: ['แดชบอร์ดคู่แข่งใน Power BI', 'A competitor dashboard in Power BI'], tracks: ['da'], year: '2026',
    jacket: { img: v('pbi-overview'), pos: '30% 70%' },
    head: ['ตลาดโตทุกปี แต่เรายังตามที่หนึ่งอยู่เท่าตัว', 'The market keeps growing. We are still half the size of the leader.'],
    lede: ['แดชบอร์ด Power BI 4 หน้า จากข้อมูลขาย 8 ปี 6 ประเทศ ตั้งใจให้เปิดมาแล้วรู้เรื่องเลยว่า Sintec อยู่ตรงไหน และควรไปทางไหนต่อ', 'A four-page Power BI dashboard on 8 years of sales in 6 countries, built so you can see right away where Sintec stands and where to go next.'],
    who: ["ทีม 3 คน เราเป็นคน clean data", "Team of 3. I cleaned the data."],
    tools: 'Power BI',
    quick: { problem: ["ยอดขาย 6 ประเทศมาคนละไฟล์ มองไม่ออกว่าเราอยู่ตรงไหน", "Sales from 6 countries came in separate files. Nobody could see where we stood."], me: ["ทีม 3 คน เราเป็นคน clean data ก่อนเข้าแดชบอร์ด", "Team of 3. I cleaned the data before it reached the dashboard."], result: ["Sintec อยู่ที่ 2 ขายได้ $117M ยังตาม Artisans ที่ $235M", "Sintec is second at $117M, behind Artisans at $235M."] },
    how: [
      { h: ["1.8 ล้านแถว จาก 6 ไฟล์", "1.8 million rows, 6 files"], p: ["แต่ละประเทศแยกไฟล์กันมา ต้องรวมให้อยู่ที่เดียวก่อน", "One file per country. They had to become one table first."] },
      { h: ["ไฟล์ใหญ่สุด ไม่บอกว่าประเทศอะไร", "The biggest file had no country"], p: ["5 ไฟล์มีคอลัมน์ Country แต่ไฟล์ 753,619 แถวไม่มี", "Five files had a Country column. The one with 753,619 rows did not."] },
      { h: ["ตารางบริษัทมาแบบตะแคง", "A table lying on its side"], p: ["14 บริษัทเรียงเป็นคอลัมน์ ใช้ต่อไม่ได้ถ้าไม่จับพลิก", "14 companies ran across as columns. No use until it is turned upright."] },
      { h: ["ราคาที่บวกไม่ได้", "Prices that will not add up"], p: ["ช่องราคาเขียนว่า “USD 412.13” คอมพิวเตอร์เห็นเป็นตัวหนังสือ", "The price cell says “USD 412.13”. To a computer, that is text."] },
    ],
    link: { label: 'ไฟล์แดชบอร์ด', url: 'https://drive.google.com/drive/folders/1o6JJRRQ4EImy-10XUw8hXVOk3HOLpXx9?usp=drive_link' },
    beats: [],
  },
  {
    slug: 'game-sales', name: 'Game Sales', what: ['เครื่องเกมมีผลกับยอดขายไหม', 'Does the console affect game sales?'], tracks: ['da'], year: '2025',
    jacket: { img: v('game-sales-1'), pos: '50% 60%' },
    head: ['เกมลงเครื่องไหนก็ขายได้เท่ากัน จริงหรือเปล่า', 'Does the console change how well a game sells?'],
    lede: ['งานเดี่ยววิชา Data Analysis เอายอดขายเกมในอเมริกาเหนือมาเทียบ 5 เครื่อง แล้วคำนวณ 3 ทาง ทั้งมือ R และ SPSS ให้แน่ใจว่าได้คำตอบเดียวกัน', 'A solo project for Data Analysis. I compared North American sales across five platforms and worked it out three ways, by hand, in R and in SPSS, to be sure they agreed.'],
    who: ['ทำคนเดียว', 'Solo'],
    tools: 'Excel, R Commander, SPSS',
    quick: { problem: ["เกมลงเครื่องไหน มีผลกับยอดขายหรือเปล่า", "Does the console change how well a game sells?"], me: ["ทำคนเดียว คัดข้อมูล 16,598 แถวเหลือ 2,431 เกม แล้วทดสอบสถิติ", "Solo. Cut 16,598 records to 2,431 games and ran the statistics."], result: ["มีผลจริง คำนวณมือ R และ SPSS ได้คำตอบตรงกัน", "It does. By hand, R and SPSS all agree."] },
    how: [
      { h: ["16,598 เหลือ 2,431", "16,598 down to 2,431"], p: ["คัดเหลือเฉพาะเกมใน 5 เครื่องที่จะเทียบ", "Only games on the five platforms being compared made the cut."] },
      { h: ["คิดเลขเรื่องเดิม 3 รอบ", "Same sum, three times"], p: ["ทำมือ ทำใน R ทำใน SPSS ได้ F = 34.54 ตรงกัน", "By hand, in R, in SPSS. All gave F = 34.54."] },
      { h: ["PC อาจไม่ได้ขายแย่ขนาดนั้น", "PC may not be that bad"], p: ["ชุดข้อมูลนับยอดดิจิทัลไม่ครบ คนซื้อผ่าน Steam อาจหายไปเยอะ", "The dataset misses digital sales, so many Steam buyers may be gone."] },
    ],
    link: { label: 'อ่านรายงาน', url: 'https://drive.google.com/file/d/1J1lt4KN9m9Gu51Q9eQ3P3CWfjy77uBCI/view?usp=drive_link' },
    beats: [],
  },
];
