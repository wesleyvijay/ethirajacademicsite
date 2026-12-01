export const units=[
{id:1,title:'Foundations of intelligence',subtitle:'Understand the ideas behind AI.',icon:'brain',topics:['Introduction, growth and applications of AI','Brain science and problem solving','Turing test and chatbots','History: first beginnings, logic and connectionism','Reasoning under uncertainty','Distributed, autonomous and learning agents','AI and society; employment','Agents and knowledge-based systems'],lessons:[
['What makes a system intelligent?','Artificial intelligence studies systems that perceive information, reason about it and choose actions toward a goal. An agent receives percepts from an environment and acts through an interface. Its performance measure defines success.','A route-planning agent receives a map and traffic estimates. It chooses a route using travel time as a performance measure. The shortest route is not always the fastest.','Identify the percepts, actions and performance measure of a library recommendation agent.'],
['From rules to learning','A knowledge-based system stores facts and rules explicitly. A learning system estimates patterns from examples. Connectionist approaches use networks of interconnected units. Both approaches can fail when assumptions or data fail.','An explicit rule enforces a borrowing limit. A learned model predicts which books a student might enjoy.','Why might these two library tasks need different approaches?'],
['The Turing test and uncertainty','The Turing test concerns whether conversational behaviour can be distinguished from human behaviour. A conversational test does not establish correctness or consciousness. Reasoning under uncertainty represents incomplete information rather than assuming every fact is known.','A fluent assistant can give an incorrect date. Fluency and factual accuracy need separate evaluation.','Describe a situation where an agent must act with incomplete information.'],
['Autonomy, cooperation and society','Autonomous agents select actions within a defined scope. Distributed systems coordinate multiple agents or components. Evaluate AI applications through benefits, failure modes, effects on job tasks and the role of human review.','An assistant suggests practice questions; a teacher decides whether they are suitable for an assessment.','Which educational decisions should stay with faculty, and why?']]},
{id:2,title:'Propositional logic',subtitle:'Turn statements into precise reasoning.',icon:'logic',topics:['Inference patterns, validity and invalidity','Classification, consequence and update','Natural language to logical notation','Inclusive and exclusive disjunction','Implication and double implication','Ambiguity and semantic situations','Truth tables and binary arithmetic','Tautology and contradiction','Conjunctive normal form and equivalence'],lessons:[
['Statements and connectives','A proposition has a truth value. Negation reverses it; conjunction requires both propositions; inclusive disjunction requires at least one. Exclusive disjunction requires exactly one. Translate the meaning before choosing a connective.','Let P mean “the lab is open” and Q mean “a tutor is available”. P & Q requires both conditions; P | Q also allows both.','Translate: the lab is open, but a tutor is not available.'],
['Implication and equivalence','P → Q is false only when P is true and Q is false. It does not assert causation. P ↔ Q is true when both propositions have the same truth value. A statement and its converse are not generally equivalent.','If a number is divisible by 4, it is even. The converse is false: 6 is even but not divisible by 4.','Compare P → Q and Q → P using a truth table.'],
['Validity and truth tables','An argument is valid if every interpretation making all premises true also makes its conclusion true. A tautology is always true, a contradiction always false, and a contingency sometimes true. Truth and validity describe different things.','P and P → Q entail Q. ((P & (P -> Q)) -> Q) is a tautology.','Find a counterexample to P → Q, Q, therefore P.'],
['Normal forms and binary arithmetic','Conjunctive normal form is an AND of clauses, each an OR of literals. Replace implications, push negations inward using De Morgan’s laws and distribute OR over AND. In binary, 1 + 1 = 10: a sum bit of 0 and a carry of 1.','¬(P ∨ Q) is equivalent to ¬P ∧ ¬Q. P → Q becomes ¬P ∨ Q.','Convert P → (Q & R) into CNF.']]},
{id:3,title:'Predicate logic & inference',subtitle:'Reason about objects, relations and rules.',icon:'nodes',topics:['First-order predicate logic','Modus ponens and modus tollens','Hypothetical and disjunctive syllogism','Addition, simplification and resolution','Quantifiers and their properties','Free and bound variables','Universal generalisation and instantiation','Existential instantiation and introduction','Unification: conditions and algorithm','Resolution steps','Forward and backward chaining'],lessons:[
['Predicates and quantifiers','A predicate describes an object or relation, such as Student(x) or Studies(x, AI). ∀ means “for every”; ∃ means “there exists”. A variable is bound within its quantifier’s scope and free otherwise. Quantifier order changes meaning.','∀x ∃y Helps(y,x): everyone has someone who helps them. ∃y ∀x Helps(y,x): one person helps everyone.','Express “Some student studies Python” using predicates.'],
['Rules of inference','Modus ponens derives Q from P and P → Q. Modus tollens derives ¬P from P → Q and ¬Q. Hypothetical syllogism chains implications. Disjunctive syllogism derives Q from P ∨ Q and ¬P. Simplification extracts P from P ∧ Q; addition derives P ∨ Q from P.','All enrolled students can use the lab. Maya is enrolled. Universal instantiation and modus ponens establish that Maya can use the lab.','Why is affirming the consequent invalid?'],
['Instantiation and unification','Universal instantiation substitutes a term for a universally quantified variable. Existential instantiation introduces a fresh witness. Unification finds a consistent substitution making expressions identical; an occurs check prevents a variable from containing itself.','parent(X,ravi) and parent(meena,Y) unify with X = meena, Y = ravi. f(X) and g(X) do not unify.','Can pair(X,X) unify with pair(a,b) if a and b differ?'],
['Resolution and chaining','Resolution eliminates complementary literals from clauses. First-order resolution also needs unification and conversion to clause form. Forward chaining begins with facts; backward chaining begins with a goal and seeks supporting rules and facts.','Fact: enrolled(asha). Rule: eligible(X) if enrolled(X). Forward chaining adds eligible(asha). Backward chaining asks whether enrolled(asha) establishes the goal.','Which direction suits checking one person’s eligibility?']]},
{id:4,title:'Programming with Prolog',subtitle:'Describe what is true. Ask what follows.',icon:'code',topics:['Why Prolog for AI','Rules and syntax','Constants, variables and characters','Operators','Equality and unification','Arithmetic','Satisfying goals'],lessons:[
['Facts, rules and queries','Prolog describes relations through facts and rules. Atoms usually start lowercase; variables start uppercase or with an underscore. A period ends a clause. A query asks whether goals can be satisfied.','parent(meena,ravi).\nancestor(X,Y) :- parent(X,Y).\nQuery: ancestor(meena,ravi).','What does parent(meena,X) ask?'],
['Unification and equality','The = operator attempts unification. The is operator evaluates an arithmetic expression on the right and unifies the result on the left. Arithmetic equality =:= compares evaluated expressions.','X = 2 + 3 binds X to a compound term. X is 2 + 3 binds X to 5. 5 =:= 2 + 3 succeeds.','Why does 5 = 2 + 3 fail?'],
['Goals and execution order','A rule head holds if its body goals succeed. Commas represent conjunction. Prolog normally tries clauses in order and solves goals left to right, exploring alternatives through backtracking. Goal order affects termination.','grandparent(X,Z) :- parent(X,Y), parent(Y,Z).','What intermediate relationship establishes a grandparent query?'],
['Arithmetic and errors','Arithmetic inputs generally need values before evaluation. Use explicit base cases and inspect goal ordering when a program produces an instantiation error or does not terminate.','double(X,Y) :- Y is 2 * X. double(3,Y) gives Y = 6. double(X,6) cannot generally solve for X using is.','How does a mathematical equation differ from Prolog’s is?']]},
{id:5,title:'Prolog data structures',subtitle:'Explore recursion, search and backtracking.',icon:'tree',topics:['Trees and lists','Recursive search and mapping','Recursive comparison','Joining structures','Accumulators versus difference structures','Backtracking and multiple solutions','Cut: uses and problems'],lessons:[
['Lists, trees and recursive search','A nonempty list decomposes as [Head|Tail]; [] is empty. Tree terms represent branches recursively. Define a base case and reduce the structure on each recursive step.','member_of(X,[X|_]).\nmember_of(X,[_|T]) :- member_of(X,T).','Trace member_of(b,[a,b,c]).'],
['Mapping, joining and comparison','Recursive mapping applies a relation to each item. Joining lists relates two input lists to their concatenation. Structural comparison checks corresponding components recursively.','join([],L,L).\njoin([H|T],L,[H|R]) :- join(T,L,R).','Trace join([a,b],[c],R).'],
['Accumulators and difference lists','An accumulator carries a partial result through recursion. A difference list represents a list segment with a pair such as Front-Tail, leaving the tail open. Linking open tails can avoid repeated traversal of a prefix.','reverse_acc([],A,A).\nreverse_acc([H|T],A,R) :- reverse_acc(T,[H|A],R).','What does the accumulator contain after processing a then b?'],
['Backtracking and cut','Backtracking revisits choice points to find alternatives. Cut (!) commits to choices made since entering the current predicate invocation. It may improve search but can remove valid answers and make clause order significant.','A member query can return several list items on backtracking. An early cut can retain only the first.','Why compare a predicate’s answers with and without a cut?']]}
];
const lab=(id,title,topic,objective,algorithm,code,input,output,tests,mistake,viva)=>({id,title,topic,objective,algorithm,code,input,output,tests,mistake,viva});
export const labs=[
lab(1,'Temperature converter','Input · arithmetic','Convert Fahrenheit and Celsius according to the user’s choice.',['Read conversion direction and temperature.','Apply C = (F − 32) × 5/9 or F = C × 9/5 + 32.','Display the result and unit.'],`choice = input("Convert to C or F: ").strip().upper()
temperature = float(input("Temperature: "))
if choice == "C":
    print(f"{(temperature - 32) * 5 / 9:.2f} C")
elif choice == "F":
    print(f"{temperature * 9 / 5 + 32:.2f} F")
else:
    print("Choose C or F")`,'C\n212','100.00 C',[{input:'C\n32',expected:'0.00 C'},{input:'F\n100',expected:'212.00 F'},{input:'C\n-40',expected:'-40.00 C'}],'Convert input with float() before arithmetic.',['Why use float?','Where do the two scales agree?']),
lab(2,'Nested-loop patterns','Loops · patterns','Construct the increasing star pattern using a nested loop.',['Read a row count.','Loop over rows.','Print one star per inner iteration, then a newline.'],`rows = int(input("Rows: "))
for row in range(1, rows + 1):
    for column in range(row):
        print("*", end="")
    print()`,'5','*\n**\n***\n****\n*****',[{input:'3',expected:'*\n**\n***'},{input:'1',expected:'*'}],'The final print() belongs inside the outer loop only.',['Why use two loops?','How many stars appear for n rows?']),
lab(3,'Student grade calculator','Conditions · lists','Calculate total, percentage and grade for five subjects.',['Read five marks between 0 and 100.','Find total and percentage.','Check thresholds from highest to lowest.'],`marks = [float(input("Mark: ")) for _ in range(5)]
if any(mark < 0 or mark > 100 for mark in marks):
    print("Marks must be between 0 and 100")
else:
    total = sum(marks)
    percentage = total / 5
    if percentage >= 80: grade = "A"
    elif percentage >= 70: grade = "B"
    elif percentage >= 60: grade = "C"
    elif percentage >= 40: grade = "D"
    else: grade = "E"
    print(f"Total: {total:g}")
    print(f"Percentage: {percentage:g}%")
    print(f"Grade: {grade}")`,'80\n75\n90\n85\n70','Total: 400\nPercentage: 80%\nGrade: A',[{input:'40\n40\n40\n40\n40',expected:'Total: 200\nPercentage: 40%\nGrade: D'},{input:'70\n70\n70\n70\n70',expected:'Total: 350\nPercentage: 70%\nGrade: B'},{input:'80\n80\n80\n80\n80',expected:'Total: 400\nPercentage: 80%\nGrade: A'}],'Grade B is interpreted as 70 ≤ percentage < 80; source wording is incomplete.',['Why use elif?','Which grade applies at 80%?']),
lab(4,'Area of shapes','Functions · geometry','Calculate the area of a rectangle, square, circle or triangle.',['Choose a shape.','Read positive dimensions.','Apply the area formula.'],`import math
shape = input("Shape: ").strip().lower()
if shape == "rectangle":
    area = float(input("Length: ")) * float(input("Width: "))
elif shape == "square":
    side = float(input("Side: ")); area = side ** 2
elif shape == "circle":
    radius = float(input("Radius: ")); area = math.pi * radius ** 2
elif shape == "triangle":
    area = 0.5 * float(input("Base: ")) * float(input("Height: "))
else:
    raise ValueError("Choose rectangle, square, circle or triangle")
print(f"Area: {area:.2f}")`,'circle\n3','Area: 28.27',[{input:'square\n4',expected:'Area: 16.00'},{input:'triangle\n8\n5',expected:'Area: 20.00'}],'Use ** for powers; ^ is bitwise. This basic solution assumes positive dimensions.',['Why use math.pi?','Why divide triangle area by two?']),
lab(5,'Prime numbers below 20','Loops · number theory','Print every prime number strictly below 20.',['Check candidates 2 to 19.','Try divisors up to the square root.','Print candidates without divisors.'],`primes = []
for number in range(2, 20):
    for divisor in range(2, int(number ** 0.5) + 1):
        if number % divisor == 0:
            break
    else:
        primes.append(number)
print(*primes)`,'','2 3 5 7 11 13 17 19',[{input:'',expected:'2 3 5 7 11 13 17 19'}],'1 is not prime; the loop else runs when no break occurs.',['Why stop at the square root?','What is the smallest prime?']),
lab(6,'Recursive factorial','Recursion · functions','Compute the factorial of a non-negative integer recursively.',['Reject negative input.','Return 1 for 0 or 1.','Return n × factorial(n − 1).'],`def factorial(n):
    if n < 0:
        raise ValueError("Use a non-negative integer")
    if n <= 1:
        return 1
    return n * factorial(n - 1)

number = int(input("Number: "))
print(factorial(number))`,'5','120',[{input:'0',expected:'1'},{input:'1',expected:'1'},{input:'6',expected:'720'}],'Missing the base case causes unbounded recursion. Large inputs can exceed the recursion limit.',['Why is 0! equal to 1?','What does the call stack store?']),
lab(7,'Even and odd counter','Lists · conditions','Count even and odd values in N input integers.',['Read N and N integers.','Classify using remainder modulo 2.','Display both counts.'],`count = int(input("N: "))
numbers = [int(input("Number: ")) for _ in range(count)]
even = sum(1 for number in numbers if number % 2 == 0)
print(f"Even: {even}")
print(f"Odd: {len(numbers) - even}")`,'5\n1\n2\n3\n4\n0','Even: 3\nOdd: 2',[{input:'3\n-2\n-3\n0',expected:'Even: 2\nOdd: 1'},{input:'0',expected:'Even: 0\nOdd: 0'}],'Zero is even. Convert strings to integers.',['How does modulo handle negative integers?','How would you validate N?']),
lab(8,'Reverse words with a class','Classes · strings','Use a Python class to reverse the order of words.',['Define a class method.','Split the sentence.','Reverse and join the words.'],`class WordReverser:
    def reverse(self, sentence):
        return " ".join(sentence.split()[::-1])

sentence = input("Sentence: ")
print(WordReverser().reverse(sentence))`,'Python is expressive','expressive is Python',[{input:'hello world',expected:'world hello'},{input:'one',expected:'one'}],'Reverse words rather than characters; split() normalises whitespace.',['What does self mean?','How does a -1 slice work?']),
lab(9,'Count tuple occurrences','Tuples · lists','Count tuple occurrences of the items specified in a list.',['Read the tuple and target items.','Count each distinct target.','Add the counts.'],`values = tuple(input("Tuple items: ").split())
targets = input("Target items: ").split()
count = sum(values.count(item) for item in set(targets))
print(count)`,'a a c b d\na b','3',[{input:'a a c b d\na b',expected:'3'},{input:'x x y\nz',expected:'0'}],'Distinct targets are counted once; duplicate-target behaviour is unspecified in the syllabus.',['How does a tuple differ from a list?','Why use set(targets)?']),
lab(10,'Savings account inheritance','OOP · inheritance','Extend a bank account with interest calculation.',['Define a parent account class.','Add rate in a savings subclass.','Credit interest for one period.'],`class BankAccount:
    def __init__(self, balance):
        self.balance = balance

class SavingsAccount(BankAccount):
    def __init__(self, balance, rate):
        super().__init__(balance)
        self.rate = rate
    def add_interest(self):
        self.balance += self.balance * self.rate / 100

account = SavingsAccount(float(input("Balance: ")), float(input("Rate %: ")))
account.add_interest()
print(f"Balance: {account.balance:.2f}")`,'1000\n5','Balance: 1050.00',[{input:'2000\n10',expected:'Balance: 2200.00'},{input:'100\n0',expected:'Balance: 100.00'}],'Treat 5% as 5/100. This exercise models one interest period, not a banking service.',['What is inherited?','Why call super().__init__?']),
lab(11,'Copy odd-numbered lines','Files · enumeration','Copy lines 1, 3, 5 and so on into a new text file.',['Open source and destination.','Enumerate from 1.','Copy odd-numbered lines.'],`# Browser fixture: create a sample input file.
with open("source.txt", "w") as file:
    file.write("alpha\\nbeta\\ngamma\\ndelta\\nepsilon\\n")
with open("source.txt") as source, open("odd_lines.txt", "w") as destination:
    for number, line in enumerate(source, start=1):
        if number % 2 == 1:
            destination.write(line)
with open("odd_lines.txt") as result:
    print(result.read(), end="")`,'','alpha\ngamma\nepsilon',[{input:'',expected:'alpha\ngamma\nepsilon'}],'Start line numbering at 1. Browser files are temporary.',['Why use with?','What does start=1 change?']),
lab(12,'Turtle graphics window','Graphics · coordinates','Create a Turtle graphics window of a specified size.',['Import turtle.','Create and resize a Screen.','Keep the desktop window open.'],`import turtle
screen = turtle.Screen()
screen.setup(width=600, height=400)
screen.title("Ethiraj Python Lab")
pen = turtle.Turtle()
for _ in range(4):
    pen.forward(80)
    pen.right(90)
screen.mainloop()`,'','A 600 × 400 desktop window with a square.',[],'Standard Turtle needs a desktop GUI. Download this program and use desktop Python with Tk support.',['Why use mainloop?','How do drawing coordinates differ from screen dimensions?']),
lab(13,'Towers of Hanoi','Recursion · algorithms','Move disks between three pegs recursively.',['Move n − 1 disks to the auxiliary peg.','Move the largest to the destination.','Move the remaining disks to the destination.'],`def hanoi(n, source, auxiliary, destination):
    if n == 0:
        return
    hanoi(n - 1, source, destination, auxiliary)
    print(f"{source} -> {destination}")
    hanoi(n - 1, auxiliary, source, destination)

n = int(input("Disks (0–8): "))
if not 0 <= n <= 8:
    raise ValueError("Use 0 to 8 disks in this demonstration")
hanoi(n, "A", "B", "C")`,'2','A -> B\nA -> C\nB -> C',[{input:'1',expected:'A -> C'},{input:'2',expected:'A -> B\nA -> C\nB -> C'}],'Preserve peg roles across recursive calls.',['Why are 2ⁿ − 1 moves needed?','What is the base case?']),
lab(14,'Dictionary menu','Dictionaries · menus','Create a menu-driven word dictionary.',['Maintain a dictionary.','Offer add, lookup and exit.','Handle missing words.'],`words = {}
while True:
    choice = input("1 Add, 2 Find, 3 Exit: ").strip()
    if choice == "1":
        word = input("Word: ").strip().lower()
        words[word] = input("Meaning: ")
    elif choice == "2":
        word = input("Word: ").strip().lower()
        print(words.get(word, "Not found"))
    elif choice == "3":
        break
    else:
        print("Choose 1, 2 or 3")`,'1\nalgorithm\nA sequence of steps\n2\nalgorithm\n3','A sequence of steps',[{input:'2\nunknown\n3',expected:'Not found'},{input:'1\nloop\nRepetition\n2\nloop\n3',expected:'Repetition'}],'Include an exit option and use get() for missing keys.',['Can keys repeat?','What happens when a key is assigned again?']),
lab(15,'Hangman','Strings · sets · loops','Implement a word-guessing game with limited wrong guesses.',['Choose a word and initialise a guess set.','Reveal matching letters and count new wrong guesses.','Stop on success or exhausted attempts.'],`secret = "python"  # Fixed for reproducible tests.
guessed = set()
remaining = 6
while remaining and not set(secret) <= guessed:
    print(" ".join(letter if letter in guessed else "_" for letter in secret))
    guess = input("Letter: ").strip().lower()
    if len(guess) != 1 or not guess.isalpha():
        print("Enter one letter"); continue
    if guess in guessed:
        print("Already guessed"); continue
    guessed.add(guess)
    if guess not in secret:
        remaining -= 1
print("You win!" if set(secret) <= guessed else "Word: " + secret)`,'p\ny\nt\nh\no\nn','_ _ _ _ _ _\np _ _ _ _ _\np y _ _ _ _\np y t _ _ _\np y t h _ _\np y t h o _\nYou win!',[{input:'p\ny\nt\nh\no\nn',expected:'_ _ _ _ _ _\np _ _ _ _ _\np y _ _ _ _\np y t _ _ _\np y t h _ _\np y t h o _\nYou win!'}],'Do not penalise repeated guesses; use a set to remove duplicates.',['Why use a set?','How could you pick a random word?'])
];
export const questions=[
{unit:1,q:'What defines an agent’s success?',options:['Its performance measure','Its answer length','Its number of rules','Its interface colour'],answer:0,why:'The performance measure describes the outcome the agent should achieve.'},
{unit:1,q:'Does fluent conversation guarantee factual correctness?',options:['Always','For long answers','No','Only in English'],answer:2,why:'Fluency and accuracy are separate. Verify factual claims.'},
{unit:2,q:'When is P → Q false?',options:['P false, Q false','P true, Q false','P false, Q true','P true, Q true'],answer:1,why:'Implication is false only when the premise is true and conclusion false.'},
{unit:2,q:'Which is equivalent to ¬(P ∨ Q)?',options:['¬P ∨ ¬Q','P ∧ Q','¬P ∧ ¬Q','P ∨ ¬Q'],answer:2,why:'De Morgan’s law changes OR to AND and negates both propositions.'},
{unit:2,q:'A proposition true in every interpretation is a…',options:['Contradiction','Contingency','Predicate','Tautology'],answer:3,why:'Every row of a tautology’s truth table is true.'},
{unit:3,q:'Which rule derives Q from P and P → Q?',options:['Modus tollens','Modus ponens','Addition','Simplification'],answer:1,why:'Modus ponens applies an implication to an established premise.'},
{unit:3,q:'What does ∃x Student(x) mean?',options:['Everyone is a student','There are no students','At least one student exists','Exactly one student exists'],answer:2,why:'Existential quantification asserts at least one witness, not exactly one.'},
{unit:3,q:'Backward chaining begins with…',options:['A goal to establish','Every possible fact','A random rule','A truth table'],answer:0,why:'It works backward from a goal to supporting premises.'},
{unit:4,q:'X is 2 + 3 binds X to…',options:['The term 2 + 3','true','5','An unbound variable'],answer:2,why:'is evaluates the arithmetic expression before unification.'},
{unit:4,q:'Which is a Prolog variable?',options:['student','maya','course','Student'],answer:3,why:'An unquoted identifier starting uppercase denotes a variable.'},
{unit:5,q:'What is the tail in [a,b,c]?',options:['a','[b,c]','c','[]'],answer:1,why:'[H|T] separates the first element from the remaining list.'},
{unit:5,q:'A Prolog cut can…',options:['Guarantee all solutions','Prune choice points','Evaluate arithmetic','Create a variable'],answer:1,why:'Cut commits to choices and can remove alternative solutions.'}
];
export const references=[['Recommended textbook','Elaine Rich, Kelvin Knight, Sivashankar B Nair','Artificial Intelligence','McGraw Hill, 5th edition, 2025'],['Recommended textbook','S. Russell and P. Norvig','Artificial Intelligence: A Modern Approach','Pearson Education India, 4th edition, 2022'],['Reference','Lavika Goel','Artificial Intelligence: Concepts and Applications','Wiley, 2021'],['Reference','Saptarsi Goswami','AI for Everyone: A Beginner’s Handbook for Artificial Intelligence','Pearson Education, 2024'],['Reference','Oswald Campesato','Artificial Intelligence, Machine Learning and Deep Learning','Mercury Learning and Information, 2020'],['Reference','Chip Huyen','AI Engineering: Building Applications with Foundation Models','O’Reilly, 2024 — bibliographic details need verification']];
