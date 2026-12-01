// Original Computer Science pilot practice bank. This public practice key is separate from recorded assessments.
export const sections = [
  {id:'quantitative', name:'Quantitative aptitude', count:15},
  {id:'logical', name:'Logical reasoning', count:15},
  {id:'verbal', name:'Verbal ability', count:10},
  {id:'data', name:'Data interpretation', count:10}
];

export const exhibits = {
  workshops: {
    title:'Workshop registrations and attendance', columns:['Workshop','Registered','Attended'],
    rows:[['Python',40,32],['Logic',36,30],['Robotics',50,35],['Web design',30,24]]
  },
  power: {
    title:'Energy meter readings for one lab', columns:['Day','Opening meter (kWh)','Closing meter (kWh)'],
    rows:[['Monday',210,222],['Tuesday',222,240],['Wednesday',240,255],['Thursday',255,276]]
  },
  surveys: {
    title:'Preferred study format, one response per student', columns:['Group','Video','Text','Both equally'],
    rows:[['A',18,12,10],['B',10,14,16],['C',12,18,10]]
  },
  loans: {
    title:'Library loans by month', columns:['Month','AI books','Python books'],
    rows:[['June',24,36],['July',30,45],['August',36,39]]
  },
  print: {
    title:'Print queue at 10 a.m.', columns:['Group','Jobs','Pages per job'],
    rows:[['Lab A',6,8],['Lab B',4,15],['Lab C',9,5],['Lab D',3,12]]
  }
};

function item(id, section, question, options, correct, explanation, exhibit) {
  return {id, section, question, options, correct, explanation, exhibit};
}

const q = (id, ...fields) => item(id, 'quantitative', ...fields);
const l = (id, ...fields) => item(id, 'logical', ...fields);
const v = (id, ...fields) => item(id, 'verbal', ...fields);
const d = (id, ...fields) => item(id, 'data', ...fields);

export const aptitudeBank = [
  q(1,'Two lab groups have student counts in the ratio 3 to 5. The larger group has 18 more students. How many students are in the smaller group?',
    ['18','27','36','45'],1,'The difference of two ratio parts equals 18 students, so each part is 9 students. The smaller group has 3 × 9 = 27 students.'),
  q(2,'A campus bus covers 126 km in 2 hours 15 minutes. What is its average speed?',
    ['50 km/h','54 km/h','56 km/h','63 km/h'],2,'Convert 15 minutes into 0.25 hours. Average speed = 126 ÷ 2.25 = 56 km/h.'),
  q(3,'Four quiz scores have a mean of 17. Three scores are 12, 18 and 21. What is the fourth score?',
    ['17','16','19','20'],0,'Four scores totalling 4 × 17 = 68 have mean 17. The three known scores total 51, leaving 68 − 51 = 17.'),
  q(4,'A workshop kit costs ₹800 before a 15% discount. A flat ₹40 delivery charge is added after the discount. How much is paid?',
    ['₹680','₹704','₹714','₹720'],3,'The discount is 0.15 × 800 = ₹120. The kit costs ₹680 after discount and ₹720 including delivery.'),
  q(5,'A printer working alone finishes a batch in 12 minutes. A second printer working alone takes 6 minutes for an identical batch. At constant rates, how long do they take to print one batch together?',
    ['3 minutes','4 minutes','8 minutes','9 minutes'],1,'Together the printers complete 1/12 + 1/6 = 1/4 batch per minute. One batch takes 4 minutes.'),
  q(6,'A box contains 4 blue, 3 white and 5 green markers. One marker is chosen uniformly at random. What is the probability that it is either blue or white?',
    ['1/3','5/12','7/12','3/4'],2,'Seven of the twelve markers are blue or white. Each marker is equally likely, so the probability is 7/12.'),
  q(7,'A club deposits ₹2,000 at 6% simple interest per year. How much interest does it earn in 18 months?',
    ['₹120','₹160','₹360','₹180'],3,'Eighteen months is 1.5 years. Simple interest = 2,000 × 0.06 × 1.5 = ₹180.'),
  q(8,'A rectangle has a perimeter of 46 cm. Its length is 5 cm greater than its width. What is its area?',
    ['126 cm²','120 cm²','132 cm²','144 cm²'],0,'Length + width = 23. If width is w, then 2w + 5 = 23, so w = 9 and length = 14. Area = 14 × 9 = 126 cm².'),
  q(9,'Two alert lights first flash together at 10:00:00. One flashes every 18 seconds and the other every 24 seconds. When do they next flash together?',
    ['10:00:42','10:01:00','10:01:12','10:01:36'],2,'The least common multiple of 18 (2 × 3²) and 24 (2³ × 3) is 72 seconds. Add 1 minute 12 seconds to 10:00:00.'),
  q(10,'The numbers of errors found in six programs are 3, 8, 2, 7, 5 and 1. What is the median?',
    ['3','4','5','6'],1,'Sort the counts to get 1, 2, 3, 5, 7, 8. The middle pair is 3 and 5, whose mean is 4.'),
  q(11,'A shop buys 12 identical notebooks for ₹360 in total and sells them for ₹36 each. What is the profit as a percentage of the cost?',
    ['20%','12%','16%','24%'],0,'Cost per notebook is ₹30, so profit is ₹6. Profit percentage = (6 ÷ 30) × 100 = 20%.'),
  q(12,'A 4.5 MB file is copied at a constant rate of 300 kB per second. Using 1 MB = 1,000 kB, how long does the copy take?',
    ['10 seconds','12 seconds','18 seconds','15 seconds'],3,'4.5 MB equals 4,500 kB. Divide 4,500 kB by 300 kB per second to obtain 15 seconds.'),
  q(13,'A water tank is 3/8 full. Adding 30 litres makes it 3/4 full. What is the tank’s capacity?',
    ['60 litres','80 litres','90 litres','120 litres'],1,'The increase is 3/4 − 3/8 = 3/8 of the tank. If 3/8 is 30 litres, its full capacity is 30 × 8/3 = 80 litres.'),
  q(14,'How many distinct two-letter codes can be formed from A, B, C and D if no letter is repeated and order matters?',
    ['6','8','12','16'],2,'There are 4 choices for the first letter, then 3 remaining choices for the second. The total is 4 × 3 = 12.'),
  q(15,'A learner spends 25% of a 2-hour study session reading and one-third of the full session coding. How many minutes are left?',
    ['40 minutes','45 minutes','60 minutes','50 minutes'],3,'Two hours is 120 minutes. Reading takes 30 minutes and coding takes 40 minutes, leaving 120 − 30 − 40 = 50 minutes.'),
  l(16,'A counter starts at 4. Its successive increases are +3, +5, +7 and then +9. What is the fourth value, counting 4 as the first value?',
    ['19','21','16','28'],0,'Write the values in order: 4, 7, 12, 19, 28. The fourth is 19.'),
  l(17,'All mentors are readers. No reader is absent today. Which conclusion follows?',
    ['Every reader is a mentor.','Every person present is a mentor.','No mentor is absent today.','Some mentors are absent today.'],2,'Any mentor belongs to the group of readers, and the rule excludes every reader from the absent group.'),
  l(18,'Four talks run one at a time. R follows Q immediately. P is before Q. S is after R. Which order fits?',
    ['Q, R, P, S','P, Q, R, S','P, R, Q, S','S, P, Q, R'],1,'Place the adjacent pair Q, R. P must come before that pair and S after it, giving P, Q, R, S.'),
  l(19,'One step of a code replaces each letter by the next letter in the alphabet, with Z becoming A. What does one step turn LIZ into?',
    ['MJZ','KHA','MJA','JMA'],2,'L moves to M, I to J, and Z wraps to A. Read the transformed letters in their original order: MJA.'),
  l(20,'Meena faces north. She turns right, turns 180 degrees, and then turns left. Which direction does she now face?',
    ['East','North','West','South'],3,'A right turn from north points east. A half-turn points west. A left turn from west points south.'),
  l(21,'Whenever a server accepts a task, it records a timestamp. A particular task has no timestamp. Assuming the rule always holds, what follows?',
    ['The server did not accept this task.','The server has accepted no tasks today.','The task had no input.','A timestamp will appear tomorrow.'],0,'Acceptance would guarantee a timestamp. Its absence rules out acceptance for this task by modus tollens.'),
  l(22,'A row has 26 seats. Tara occupies the 9th seat from the left. What is her position from the right?',
    ['17th','19th','18th','16th'],2,'Her right-hand position is 26 − 9 + 1 = 18. The +1 counts Tara’s own seat.'),
  l(23,'Today is Thursday. Which day is it 45 days later?',
    ['Saturday','Sunday','Monday','Tuesday'],1,'Forty-two days is six full weeks. The remaining three days advance Thursday to Friday, Saturday, then Sunday.'),
  l(24,'An instruction reads “repeat the whole red, blue, blue, green pattern.” What colour is the 19th tile, counting from 1?',
    ['Green','Red','Yellow','Blue'],3,'Four full blocks cover 16 tiles. The 19th is position 3 of the next block, which is blue.'),
  l(25,'Under inclusive OR, the statement “The lamp is on OR the bell is ringing” is false. What must be true?',
    ['The lamp is off and the bell is silent.','The lamp is on and the bell is silent.','The lamp is off and the bell is ringing.','The lamp is on and the bell is ringing.'],0,'An inclusive OR is false only when both component statements are false.'),
  l(26,'The same build has three steps. Compile takes 4 minutes. Test and Document begin as soon as Compile finishes, run in parallel and take 7 and 3 minutes respectively. When are all three complete?',
    ['7 minutes','10 minutes','11 minutes','14 minutes'],2,'After the 4-minute compile, the longer parallel step takes 7 more minutes. Completion time is 4 + max(7,3) = 11 minutes.'),
  l(27,'Use exactly the values 2, 5 and 8 once each to fill slots X, Y and Z. X is smaller than Z, and Y is the largest. Which value goes in Z?',
    ['2','5','8','Cannot be determined'],1,'Y must be 8. Of the remaining 2 and 5, X must take the smaller value, so Z takes 5.'),
  l(28,'A gate opens when exactly one of its two switches is on and stays closed otherwise. It is open and switch A is on. What is the state of switch B?',
    ['On','Either on or off','Changing state','Off'],3,'Exactly one switch is on. Switch A already fills that condition, so switch B must be off.'),
  l(29,'In a class, 14 students signed up for chess, 11 signed up for music, and 5 signed up for both. How many signed up for at least one?',
    ['20','25','30','9'],0,'Adding 14 and 11 counts the 5 shared students twice. Subtract that overlap once to get 20 distinct students.'),
  l(30,'One of three boxes contains a key. Exactly one of the following statements is true: “The key is in A”, “The key is in B”, “The key is not in A”. Which box can you rule out?',
    ['Box A','Box C','Box B','All three boxes'],2,'The first and third statements are opposites, so exactly one of them is already true. The second statement must therefore be false, excluding box B.'),
  v(31,'In “The tutor gave a concise explanation,” which word most closely replaces “concise” while preserving the meaning?',
    ['Delayed','Brief','Vague','Loud'],1,'A concise explanation uses few words while expressing the point clearly. “Brief” is the closest choice here.'),
  v(32,'Choose the sentence with correct subject–verb agreement.',
    ['Each of the programs run correctly.','The list of tasks are ready.','The results of the test is ready.','Each of the programs runs correctly.'],3,'The subject “each” is singular and takes “runs.” The phrase “of the programs” does not change the subject.'),
  v(33,'Which connector best completes the sentence? “The prototype worked indoors. ___, it failed in the rain.”',
    ['However','Therefore','Likewise','For example'],0,'The second result contrasts with the first. “However” marks that contrast.'),
  v(34,'A notice says, “The reading room closes at 4 p.m. on Friday for repairs and reopens at 9 a.m. on Saturday.” When can a student first enter after the closure?',
    ['Friday at 4 p.m.','Friday at 9 p.m.','Saturday at 9 a.m.','Saturday at 4 p.m.'],2,'The stated reopening time is Saturday at 9 a.m., which is the first entry time after the closure.'),
  v(35,'Which word is the closest opposite of “mandatory” in a course handbook?',
    ['Formal','Optional','Frequent','Lengthy'],1,'A mandatory activity is required. An optional activity is left to the student’s choice.'),
  v(36,'Arrange these instructions into a sensible sequence: (P) Submit the completed form. (Q) Open the blank form. (R) Fill in the required fields.',
    ['P, Q, R','R, P, Q','Q, P, R','Q, R, P'],3,'First open the blank form, then complete the fields. Only then can the completed form be submitted.'),
  v(37,'Which sentence uses an apostrophe to show that a single student owns a notebook?',
    ['The student’s notebook is open.','The students’ notebook is open.','The students notebook is open.','The student notebook’s is open.'],0,'The singular noun “student” takes apostrophe + s to show possession. “Students’” would indicate multiple students.'),
  v(38,'A teacher writes, “Please verify the totals before sharing the sheet.” What is the teacher asking the reader to do?',
    ['Hide the totals.','Predict the totals.','Check that the totals are correct.','Round all the totals up.'],2,'To verify a value means to check its accuracy. The check must happen before sharing.'),
  v(39,'Which revision clearly says that Nila, the reviewer, checked the report?',
    ['After reviewing it, the report was ready.','Nila checked the report before sending it.','The report checked Nila before sending it.','Before Nila, the report checked itself.'],1,'The active sentence names Nila as the subject of “checked” and the report as the object.'),
  v(40,'Read this note: “The lab plans to replace disposable cups. Students will bring reusable bottles, and a refill point will be installed.” Which heading best captures its main idea?',
    ['Buying more disposable cups','Changing the lab timetable','Repairing old computers','Reducing disposable cup use'],3,'Both the reusable bottles and the refill point support the plan to reduce disposable cup use.'),
  d(41,'Which workshop had the highest attendance as a fraction of its registrations?',
    ['Python','Logic','Robotics','Web design'],1,'The attendance fractions are 32/40 = 80%, 30/36 ≈ 83.3%, 35/50 = 70% and 24/30 = 80%. Logic has the highest fraction.','workshops'),
  d(42,'Across all four workshops, how many registrations did not result in attendance?',
    ['25','30','35','40'],2,'Subtract attendance from registrations for each workshop. The gaps are 8, 6, 15 and 6, which total 35.','workshops'),
  d(43,'What was the lab’s total energy consumption from Monday opening through Thursday closing?',
    ['66 kWh','60 kWh','72 kWh','276 kWh'],0,'The readings are cumulative and consecutive. Subtract the first opening reading of 210 from the final closing reading of 276 to get 66 kWh.','power'),
  d(44,'On which day was the greatest amount of energy consumed in the lab?',
    ['Monday','Tuesday','Wednesday','Thursday'],3,'Closing minus opening gives 12, 18, 15 and 21 kWh respectively. The largest difference is Thursday’s 21 kWh.','power'),
  d(45,'Across all groups, what fraction of students chose “Both equally”?',
    ['1/4','3/10','1/3','2/5'],1,'The “Both equally” column totals 10 + 16 + 10 = 36. Each group has 40 students, giving 36/120 = 3/10.','surveys'),
  d(46,'In which group does the number choosing Text exceed the number choosing Video by the largest amount?',
    ['Group A','Group B','Group C','Groups B and C equally'],2,'Subtract Video from Text within each group. The differences for A, B and C are −6, 4 and 6 students. Group C has the largest excess.','surveys'),
  d(47,'By what percentage did AI book loans increase from June to August?',
    ['50%','12%','33⅓%','60%'],0,'AI loans rose from 24 to 36, an increase of 12. Relative to the June starting value, the percentage increase is (12/24) × 100 = 50%.','loans'),
  d(48,'What is the mean monthly number of Python book loans across the three months?',
    ['36','39','45','40'],3,'The Python loans total 36 + 45 + 39 = 120. Dividing by the three months gives 40 loans per month.','loans'),
  d(49,'If all jobs shown are printed once, how many pages will be printed in total?',
    ['174','189','198','210'],1,'Multiply the jobs by pages per job: 48, 60, 45 and 36 pages. Their sum is 189 pages.','print'),
  d(50,'If only Lab B and Lab D print all their jobs, what is the difference between their page totals?',
    ['12 pages','15 pages','24 pages','36 pages'],2,'Lab B has 4 × 15 = 60 pages and Lab D has 3 × 12 = 36 pages. Their difference is 24 pages.','print')
];
