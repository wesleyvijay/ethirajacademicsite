// Each row gives the correct choice first. Presentation rotates the choices deterministically.
const skills = {
  31: 'Synonyms in context',
  32: 'Subject–verb agreement',
  33: 'Connecting ideas',
  34: 'Reading notices precisely',
  35: 'Antonyms in context',
  36: 'Sequencing instructions',
  37: 'Possessive apostrophes',
  38: 'Interpreting instructions',
  39: 'Writing clear sentences',
  40: 'Identifying the main idea'
};

const exercises = {
  31: [
    ['A notice says the repair is “temporary” until a new part arrives. Which word best replaces “temporary”?', 'Short-term', 'Permanent', 'Expensive', 'Invisible', 'The arrival of a replacement gives the repair a limited duration. Short-term expresses that sense.'],
    ['“The guide gave a precise location for the sensor.” Which word best replaces “precise”?', 'Exact', 'Nearby', 'Secret', 'Changing', 'A precise location identifies an exact position. A nearby location could still be many metres away.'],
    ['“Kavya was reluctant to share an unfinished draft.” Which word best replaces “reluctant”?', 'Hesitant', 'Eager', 'Required', 'Unable', 'Reluctance describes hesitation or unwillingness. The sentence gives no indication that sharing is impossible.'],
    ['The staff found a “feasible” way to reuse the old desks. Which word best replaces “feasible”?', 'Practicable', 'Mandatory', 'Costly', 'Familiar', 'A feasible proposal can be carried out. Practicable has that meaning regardless of how familiar the proposal is.'],
    ['“A sudden power cut interrupted the discussion.” Which word best replaces “interrupted”?', 'Disrupted', 'Started', 'Recorded', 'Summarised', 'The power cut broke the flow of a discussion already under way. Disrupted describes that break.']
  ],
  32: [
    ['Complete the sentence in the simple present. “One of the fans ___ loudly.”', 'hums', 'hum', 'are humming', 'have hummed', 'The subject is the singular “one,” so its simple-present verb takes -s. “Of the fans” describes the group containing that one fan.'],
    ['Complete the sentence in the simple present. “The keys to the storeroom ___ in the drawer.”', 'belong', 'belongs', 'is belonging', 'has belonged', 'The plural subject “keys” takes the base verb “belong.” The singular “storeroom” belongs to a descriptive phrase.'],
    ['Complete the sentence in the simple present. “Every member of the two teams ___ a badge.”', 'wears', 'wear', 'have worn', 'are wearing', '“Every member” refers to one member at a time. Its singular verb is “wears.”'],
    ['Complete the sentence in the simple present. “The timetable for the lectures ___ every Friday.”', 'changes', 'change', 'have changed', 'are changing', 'The thing that changes is the singular timetable. “Lectures” is inside the phrase that describes it.'],
    ['Complete the sentence in the simple present. “Both the microphone and the speaker ___ power.”', 'require', 'requires', 'is requiring', 'has required', '“Both ... and ...” joins two subjects, so the compound subject takes the plural verb “require.”']
  ],
  33: [
    ['Choose the connector that explicitly signals a contrast. “The room was small. ___, it accommodated the entire group.”', 'Nevertheless', 'Similarly', 'Therefore', 'For example', 'Accommodating everyone is unexpected in a small room. “Nevertheless” connects the unexpected result to the first statement.'],
    ['Choose the connector that signals a result. “The entrance was blocked. ___, students used the side door.”', 'Consequently', 'In contrast', 'For instance', 'Meanwhile', 'The blockage caused students to change their route. “Consequently” introduces that result.'],
    ['Which phrase introduces a specific example? “Several materials conduct electricity. ___, copper carries current in household wiring.”', 'For instance', 'On the contrary', 'In conclusion', 'Even so', 'Copper is one member of the set of conducting materials. “For instance” introduces a particular member as an example.'],
    ['Which connector signals an additional benefit? “The new lamp uses less power. ___, it lasts longer.”', 'Furthermore', 'Nevertheless', 'Instead', 'By contrast', 'A longer life is another benefit alongside lower power use. “Furthermore” adds that second point.'],
    ['Which connector signals a final step? “First write a draft. Next check the figures. ___, submit the finished report.”', 'Finally', 'Otherwise', 'Similarly', 'However', 'The words “first” and “next” establish a sequence. “Finally” marks its last step.']
  ],
  34: [
    ['A notice reads, “Return borrowed calculators to Room 6 by Thursday noon. New loans begin on Friday.” Where must a borrower return a calculator?', 'Room 6', 'Room 9', 'The front gate', 'The notice gives no room', 'The return instruction explicitly names Room 6. Friday describes the start of new loans.'],
    ['A notice reads, “The coding talk has moved from Hall B to Hall D. The 2 p.m. start time is unchanged.” Where should an attendee go?', 'Hall D', 'Hall B', 'Hall A', 'The main library', '“From Hall B to Hall D” identifies Hall D as the new venue. The time stays at 2 p.m.'],
    ['A notice reads, “Registration opens Monday at 9 a.m. and closes Wednesday at 3 p.m.” Which time is within the registration period?', 'Tuesday at noon', 'Monday at 8 a.m.', 'Wednesday at 4 p.m.', 'Thursday at noon', 'Tuesday noon falls between the opening and closing times. The other options are before opening or after closing.'],
    ['A notice reads, “Groups A and B meet on Monday. Group C meets on Wednesday instead.” On which day does Group C meet?', 'Wednesday', 'Monday', 'Tuesday', 'Friday', 'The second sentence gives a specific arrangement for Group C. Its meeting day is Wednesday.'],
    ['A notice reads, “Bring a photo ID for entry. A printed ticket is optional. Bags must remain in the locker.” Which item must visitors bring for entry?', 'A photo ID', 'A printed ticket', 'A bag', 'A locker key', 'The instruction links photo ID directly to entry. The ticket is optional and the bag rule concerns storage.']
  ],
  35: [
    ['In “a scarce supply of spare parts,” which word is the closest opposite of “scarce”?', 'Abundant', 'Fragile', 'Demanding', 'Hidden', 'A scarce supply has little available. An abundant supply has plenty.'],
    ['In “an accurate reading,” which word is the closest opposite of “accurate”?', 'Inaccurate', 'Repeated', 'Recent', 'Numerical', 'An accurate reading represents the value correctly. An inaccurate reading contains an error.'],
    ['In “a flexible deadline,” which word is the closest opposite of “flexible”?', 'Fixed', 'Distant', 'Written', 'Early', 'A flexible deadline can be adjusted. A fixed deadline cannot be moved.'],
    ['In “an inclusive invitation,” which word is the closest opposite of “inclusive”?', 'Exclusive', 'Timely', 'Printed', 'Formal', 'An inclusive invitation welcomes a broad group. An exclusive invitation limits who can take part.'],
    ['In “a gradual increase in speed,” which word is the closest opposite of “gradual”?', 'Abrupt', 'Measured', 'Steady', 'Careful', 'A gradual change unfolds in small steps. An abrupt change takes place suddenly.']
  ],
  36: [
    ['Order these steps. P: Sign in with the new password. Q: Use the reset link to set the new password. R: Request a reset link.', 'R, Q, P', 'P, Q, R', 'Q, R, P', 'R, P, Q', 'Request the link first, use it to create the new password, then sign in with that password.'],
    ['Order these steps. P: Read the QR code on the printed badge. Q: Print the finished badge. R: Add the QR code to the badge design.', 'R, Q, P', 'P, R, Q', 'Q, P, R', 'R, P, Q', 'The code must be in the design before printing. Reading it on the printed badge comes after printing.'],
    ['Order these steps. P: Create a blank spreadsheet. Q: Make a chart from the entered data. R: Enter the readings into the spreadsheet.', 'P, R, Q', 'Q, R, P', 'R, P, Q', 'P, Q, R', 'The spreadsheet must exist before readings can be entered. The chart then uses those readings.'],
    ['Order these steps. P: Seal the envelope containing the signed form. Q: Sign the form. R: Put the signed form into the envelope.', 'Q, R, P', 'R, Q, P', 'P, R, Q', 'Q, P, R', 'A form must be signed before it can be placed in the envelope as a signed form. Seal the filled envelope last.'],
    ['Order these steps. P: Compare the two saved temperatures. Q: Save the first temperature. R: Save a second temperature one hour after the first.', 'Q, R, P', 'P, Q, R', 'R, P, Q', 'Q, P, R', 'Save the first reading, wait an hour and save the second. The comparison requires both saved values.']
  ],
  37: [
    ['Which phrase shows that one teacher owns a desk?', 'the teacher’s desk', 'the teachers’ desk', 'the teachers desk', 'the teacher desks’', 'For one teacher, add apostrophe + s to “teacher” to show possession.'],
    ['Which phrase shows badges belonging to several volunteers?', 'the volunteers’ badges', 'the volunteer’s badges', 'the volunteers badges', 'the volunteer badges’', 'The plural noun “volunteers” already ends in s. Place the apostrophe after that s.'],
    ['Which phrase shows a room used by several children?', 'the children’s room', 'the childrens’ room', 'the childrens room', 'the children rooms’', '“Children” is already plural and does not end in s. Add apostrophe + s for its possessive form.'],
    ['Which phrase correctly describes the handle of one suitcase?', 'the suitcase’s handle', 'the suitcases’ handle', 'the suitcases handle', 'the suitcase handles’', 'A single suitcase takes apostrophe + s. Putting the apostrophe after “suitcases” would indicate multiple suitcases.'],
    ['Which phrase shows that several players own the jerseys?', 'the players’ jerseys', 'the player’s jerseys', 'the players jerseys', 'the player jersey’s', '“Players” is the plural owner and already ends in s. Add the apostrophe after the final s.']
  ],
  38: [
    ['A lab sheet says, “Record the maximum temperature during the five-minute interval.” What should the student write down?', 'The highest temperature observed during those five minutes', 'The first reading only', 'The mean of all readings', 'The temperature five minutes before the interval', 'Maximum means highest. The interval defines which observations may be considered.'],
    ['An email asks, “Omit the draft slides from the final deck.” What action is requested?', 'Leave the draft slides out of the final deck', 'Move the draft slides to the beginning', 'Read only the draft slides aloud', 'Translate the draft slides', 'To omit something is to leave it out. The instruction specifies that the final deck should exclude those slides.'],
    ['A tutor writes, “Summarise the findings in three sentences.” What should the student produce?', 'Three sentences giving the main findings', 'Three separate copies of the report', 'A paragraph for each raw reading', 'Three questions for the tutor', 'To summarise is to state the main points briefly. The tutor specifies a three-sentence response.'],
    ['The checklist says, “Retain the receipt until the refund arrives.” What should the student do with the receipt?', 'Keep it at least until the refund arrives', 'Discard it before requesting the refund', 'Replace it with a new invoice immediately', 'Give it away before payment', '“Retain” means keep. The phrase “until the refund arrives” gives the required period.'],
    ['A worksheet says, “List the readings in ascending order.” Which action follows the instruction?', 'Arrange the values from smallest to largest', 'Arrange the values from largest to smallest', 'Write only the first value collected', 'Replace every value with its average', 'Ascending order starts with the smallest value and progresses to the largest.']
  ],
  39: [
    ['Which sentence clearly makes Farah the person who calibrated the meter?', 'Farah calibrated the meter before the trial.', 'Before Farah arrived, the meter was calibrated.', 'The meter was ready when Farah arrived.', 'Farah watched while Leela calibrated the meter.', 'In “Farah calibrated the meter,” Farah is the subject of the action. The other choices leave the actor unnamed or identify someone else.'],
    ['Which sentence clearly says that Isha sent the timetable to Rani?', 'Isha sent the timetable to Rani.', 'Rani sent the timetable to Isha.', 'Isha and Rani received a timetable.', 'A timetable reached Isha from Rani.', 'The subject Isha performs “sent.” The phrase “to Rani” identifies the recipient.'],
    ['Which revision clearly says that the technician photographed the damaged board?', 'The technician photographed the damaged board.', 'The photograph shows the technician near the board.', 'The damaged board was photographed before the technician came.', 'The technician appears in a photograph of the board.', 'Making “the technician” the subject of “photographed” identifies the person who took the picture.'],
    ['Which sentence clearly says that both assistants checked the same list together?', 'The two assistants checked one list together.', 'One assistant watched the other check a list.', 'The assistants checked different lists.', 'A list was checked before both assistants arrived.', '“The two assistants” names both actors. “One list together” explicitly describes the shared task.'],
    ['Which sentence clearly says that Mala, rather than Priya, wrote the instructions?', 'Mala wrote the instructions and sent them to Priya.', 'Priya wrote the instructions for Mala.', 'Mala asked Priya to write the instructions.', 'Mala and Priya read the instructions.', 'Mala is the subject of “wrote.” Priya is identified as the recipient.']
  ],
  40: [
    ['“Students label reusable cables after each class. A colour chart identifies the correct drawer for every label.” Which heading best fits?', 'Organising reusable lab cables', 'Buying new drawers', 'Measuring electrical resistance', 'Changing class times', 'Both the labels and the chart help students put cables in the right place.'],
    ['“New members pair up with experienced club volunteers. Each pair practises the equipment checks before a public event.” Which heading best fits?', 'Learning equipment checks through mentoring', 'Advertising a public event', 'Choosing club colours', 'Replacing all the equipment', 'The pairing and rehearsal describe how experienced volunteers teach new members the checks.'],
    ['“The reading group now posts a weekly discussion question. Short summaries are also shared so absent members can join the next discussion.” Which heading best fits?', 'Keeping reading-group members involved', 'Selecting a library building', 'Reducing the number of books', 'Writing attendance penalties', 'Discussion prompts and summaries give members, including those who missed a meeting, ways to participate.'],
    ['“A covered walkway links the two labs. During rain, students can move equipment between them without exposing it to water.” Which heading best fits?', 'Protecting equipment during rainy-day transfers', 'Moving the labs to another campus', 'Increasing the speed of the machines', 'Using water for lab equipment', 'The second sentence explains how the walkway protects equipment while it is moved between the labs.'],
    ['“The team numbered every file version. They also recorded what changed after each revision so an earlier decision could be traced.” Which heading best fits?', 'Tracking revisions to project files', 'Deleting old project folders', 'Dividing a team into pairs', 'Increasing file sizes', 'Numbered versions and change records both help the team trace the history of its work.']
  ]
};

export function verbalExercise(id, n) {
  const rows = exercises[id];
  if (!rows) throw new RangeError('Unknown verbal question ID');
  const variant = ((n % rows.length) + rows.length) % rows.length;
  const [question, correct, ...rest] = rows[variant];
  const explanation = rest.pop();
  const answer = (Number(id) + variant) % 4;
  const options = rest.slice();
  options.splice(answer, 0, correct);
  return {skill:skills[id], question, options, answer, explanation};
}
