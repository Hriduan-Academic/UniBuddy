# Block 3 catalogue official public completion — increments 1-2, uni109-uni110

Status: in progress, 29 December 2026. Block 3 is not done. This release
integrates the first verified official lists, records academic email
domains for every university, and keeps every remaining pending program
visible and honest. NO-GO for real users stays: backend disabled, every
feature flag false, 35 authenticated synthetic isolation cases NOT TESTED,
no real login, upload, posting, messaging, payment or live Buddy claimed.

## Counts after uni110

- 14 universities, 75 faculties, schools and colleges, 213 departments,
  396 programs.
- 7,877 courses listed: AIUB 1,852 plus 6,025 listed from official public
  pages for the other 13 universities.
- 252 programs still pending an official public course list, down from
  276 at increment 1 start and 270 after uni109. Pending means no courses are shown for that program. No course
  code, title, credit or semester was invented.
- 119 non-AIUB programs list official courses as partial. Partial means
  official courses are listed; it does not claim the list is the complete
  current curriculum for every elective slot.

## Integrated in uni109, 522 courses, 6 programs

Official public sources only, source named on every course record:

- BRAC University Bachelor of Pharmacy (PHR), 82 courses, complete list
  found on the official program page:
  https://www.bracu.ac.bd/avilable-program/bachelor-pharmacy-hons-phr
  Flag kept from research: PHR 305 Pharmaceutical Marketing appears in the
  page course outline without credits, so it is listed without credits.
- BRAC University Bachelor of Business Administration (BBA), 138 courses,
  official curriculum for students enrolling in 2021 and onwards:
  https://www.Bracu.ac.bd/sites/default/files/uploads/2025/03/16/The%20course%20curriculum%20for%20students%20enrolling%20in%202021%20and%20onwards.pdf
  Per-course credits are not printed except BUS400, so credits are omitted
  where the source does not state them.
- NSU BS in Electrical & Electronic Engineering (EEE), 89 courses:
  https://ece.northsouth.edu/undergraduate/academics/programs/bs-eee/
  The 3-credit open elective is unspecified in the source and the page
  reuses EEE 468 for two titles; both are kept as printed, not merged.
- NSU BS in Civil & Environmental Engineering (CEE), 92 courses:
  https://northsouth.edu/newassets/images/All%20Curricula.pdf
  One GED elective is codes-only without titles in the source and was not
  enumerated.
- NSU Bachelor of Pharmacy (BPharm), 69 courses:
  https://www.northsouth.edu/newassets/images/PHR/bpharm-curriculum-(4-years).pdf
  The 9-credit open elective category is not itemised in the source.
- IUB B.Sc. in Electrical & Electronic Engineering (EEE), 52 courses:
  https://iub.ac.bd/document/year-wise_course_distribution_-_4-yr_plan_eee_1-1-bf0793e0-1e37-495b-b67a-9f2287d944a6.pdf
  Humanity, social science and EEE elective slots are unnamed placeholders
  in the source and stay blank.

Per-university after uni109: BRAC 386 courses listed, 31 pending; NSU 364
courses listed, 28 pending; IUB 77 courses listed, 52 pending.


## Integrated in uni110, 1,511 courses, 18 programs

Official public sources only, source named on every course record, status
partial for every program below:

- East West University, 636 courses, 8 programs, official program pages
  on dev.ewubd.edu: CSE 84, EEE 56, Civil Engineering 96, Pharmacy 70,
  Economics 117, English 41, Laws (Honours) 104, Genetic Engineering and
  Biotechnology 68. Known source conflicts kept as printed, not merged:
  English lists ENG courses only with no GED list printed; Law table
  repeats near-duplicate titles under three code formats; CSE, Pharmacy
  and GEB pages carry a second Curriculum Courses section with alternate
  codes that was not merged; Economics header total conflicts with its
  structure minimum.
- UIU, 424 courses, 3 programs: BBA 225 from the official Spring 2021 to
  Fall 2022 batch course summary on sobe.uiu.ac.bd (current-batch list
  not printed, HRM 4368 printed with two title spellings and listed
  once), BSEEE 114 and BSCE 85 from official curriculum PDFs on
  uiu.ac.bd. UIU Data Science stays pending: its official course plan
  prints codes and credits without course titles, and titles were not
  invented. UIU Pharmacy, Economics and English pages print no course
  list and stay pending.
- Daffodil International University, 451 courses, 7 programs, official
  program pages on webbackend.daffodilvarsity.edu.bd: BBA 35 named
  courses (13 printed placeholder slots such as Open Elective and
  Compulsory Major are not named courses and are not listed), Software
  Engineering 85, EEE 97, Pharmacy 78, Law 48, Textile Engineering 73,
  Public Health 35. Credit sums match page totals for BBA, Pharmacy,
  Law, Textile and Public Health; SWE and EEE include all named
  elective alternatives so their sums exceed program totals. Daffodil
  English stays pending: no complete official list could be read.
- AUST and Green University researched, nothing integrated: no complete
  official course list could be read from aust.edu or green.edu.bd
  public pages. AUST Architecture and CSE syllabus pages embed content
  that page text does not expose; Green department pages print no
  course lists. All 9 researched programs stay pending honestly.

Per-university after uni110: East West 977 courses listed, 14 pending;
UIU 553 courses listed, 11 pending; Daffodil 689 courses listed, 34
pending. Largest pending groups now: IUB 52, Daffodil 34, BRAC 31,
NSU 28, MIST 24.

## Researched but not integrated yet

These stay pending on purpose. Integrating them now would overclaim:

- BRAC EEE and ECE: official degree-requirement pages exist, but course
  tables did not extract as text with titles. Needs table extraction and
  visual verification before any course is listed.
- BRAC Architecture and LLB: no official complete course list found.
- BRAC Biotechnology and Microbiology: only double-major core and shared
  courses found, not the standalone degree lists.
- NSU Architecture: department binder list appears dated. NSU Microbiology:
  official page totals are internally inconsistent. NSU BBA: handbook core
  enumerated, GED and nine major areas not yet enumerated.
- IUB CSE: flow chart gives codes without titles and conflicts on total
  credits. IUB Pharmacy, Law and Environmental Science: only foundation
  courses marked mandatory were found, no major curriculum.
- Every other pending program, 252 in total after increment 2, still needs its official
  public list found, extracted and checked program by program. Daffodil
  41 pending, IUB 52, BRAC 31, NSU 28 and East West 22 are the largest
  groups.

## Recorded academic domains

Founder decision 29 December 2026 15:49 Asia/Dhaka: recorded academic
domains ending exactly .edu, .edu.bd or .ac.bd, exact per university.
Personal and lookalike domains are blocked. Subdomains of a recorded
domain are eligible, for example student.aiub.edu, g.bracu.ac.bd and
std.ewubd.edu.

Recorded in catalogue data uni109, checked against official public pages.
Student mail domains differ from website hosts at several universities, so
the mail domain is recorded, not only the website host:

- AIUB aiub.edu
- Daffodil International University diu.edu.bd, daffodilvarsity.edu.bd
- UIU uiu.ac.bd
- NSU northsouth.edu
- BRAC University bracu.ac.bd
- Green University green.edu.bd, green.ac.bd
- IUBAT iubat.edu
- IUT iut-dhaka.edu
- Uttara University uttara.ac.bd, uttarauniversity.edu.bd
- Asian University aub.ac.bd, aub.edu.bd
- East West University ewubd.edu, ewu.edu.bd
- AUST aust.edu
- IUB iub.edu.bd
- MIST mist.ac.bd

Recording a domain is a UniBuddy catalogue record only. UniBuddy does not
connect to any university server, database, login system or domain system,
and listing is not a university endorsement. Eligibility logic stays pure
synthetic contract logic, not mounted, with no network and no real
mailbox. Other academic suffixes such as .ac.uk and .edu.au are denied
until the founder adds them.

## Gate

tests/block3-catalogue-check.cjs proves, read-only with no network:
eligibility both directions for .edu, .edu.bd and .ac.bd, lookalike and
cross-university denial, exact recorded domains for all 14 universities,
count reconciliation 7,877 and 252, official source host on every
integrated course, root and public mirrors identical, sequence and
Pulse, Sparks, Waves, Signals kept, backend flags off. Passing this gate
is evidence for these slices only. Checker retest and founder real-phone
acceptance are still owed. Completion stays frontend public surface 94
percent, full vision 35 percent, pilot 25 percent, production 18 percent,
native 0 percent until evidence changes it.
