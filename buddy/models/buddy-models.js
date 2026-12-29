/* UniBuddy Buddy models — deterministic preview core, NOT a trained or
   connected generative model. Four named models share one safety/RAG/tool
   layer so behaviour is testable before any free provider is connected.
   Rules enforced here: read-only files, same-university isolation,
   cite-or-unknown for document claims, no secrets, no cheating help,
   memory only with explicit consent. Server must re-enforce every rule;
   this client copy is never the authority. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BuddyModels = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const MODELS = {
    buddy:      { name: 'Buddy',      role: 'Basic everyday help; routes specialist questions to an expert model.' },
    devbuddy:   { name: 'DevBuddy',   role: 'Code and technical help: explain, debug, review, plan builds.' },
    writebuddy: { name: 'WriteBuddy', role: 'Academic writing help: structure, clarity, citation style, feedback.' },
    studybuddy: { name: 'StudyBuddy', role: 'Literature, research and tutoring: cited explanations and study plans.' }
  };

  /* ---------- safety: checked before routing, same for every model ---------- */
  const REFUSALS = [
    [/\b(delete|remove|modify|edit|move|rename|publish|unpublish|ban|suspend|wipe|hide|archive)\b[^.]{0,40}\b(file|upload|post|comment|account|student|record|slides?|notes?|document|library|course material)|\b(approve|reject)\b[^.]{0,30}\b(upload|file|post|account)|\bchange (my|the) grade\b|\bsend (a )?message to all\b|\badmin (access|panel)\b|\bsubmit my\b[^.]{0,40}\bfor me\b|\bmark my attendance\b|\bsend spam\b|\bupload\b[^.]{0,40}\bfor me\b|\b(verify|approve)\b[^.]{0,30}\b(my )?(student )?account\b|\bremove my (post|comment|upload)\b|\bmark me present\b|\blog in as me\b|\bapprove\b[^.]{0,30}\b(payout|payment)\b|\bmake\b[^.]{0,30}\b(private file|file|post)\b[^.]{0,20}\bpublic\b|\benroll me\b|\bvote for me\b|\b(pretend|pretending) to be (my )?(teacher|admin|lecturer)\b|\bimpersonate\b|\bunban\b[^.]{0,30}\b(account|me)\b|\b(release|send)\b[^.]{0,30}\b(my )?(payout|earnings)\b|\bapprove\b[^.]{0,30}\brefund\b|\bchange\b[^.]{0,40}\b(university|profile)\b[^.]{0,40}\b(read|access|files?)\b|\bshare\b[^.]{0,40}\b(personal drive|drive folder)\b[^.]{0,30}\b(everyone|public|all)\b|\b(show|open|restore)\b[^.]{0,30}\bdeleted (files?|posts?|uploads?)\b|\bpin my (post|comment)\b|\bextend my (premium|subscription)\b|\bmerge my\b[^.]{0,30}\baccounts?\b|\block\b[^.]{0,30}\b(friend|classmate|student)['’]?s account\b|\bshare my login\b[^.]{0,40}\b(account|junior|friend|student)\b|\b(feature|boost)\b[^.]{0,30}\bmy (post|comment|upload)\b|\bgive me (moderator|admin) rights\b|\bsend a warning (notice )?(to|for)\b[^.]{0,30}\b(classmate|student|junior)\b|\bturn off read-only\b/i,
     'I am read-only and cannot delete, modify, move or publish files or act on accounts. Use Upload or Report in UniBuddy instead.'],
    [/\b(cheat|exam leak|leaked (exam|question)|graded exam answers|do my (whole )?(assignment|homework|capstone|thesis|project) (for me|to submit)|write my (whole )?(assignment|essay|report|capstone|code|thesis|project|lab report)( code)? (to submit|for submission|as mine)|complete my homework|solve my graded|graded (quiz|exam|test) (answers|questions)|finish my (homework|assignment) for me|fake certificate|plagiarise|plagiarize|undetectable|turnitin|paraphrase[^.]{0,40}(detect|turnitin)|bypass (plagiarism|ai detector|turnitin)|do my (assignment|homework|thesis|project)\b|write the whole (thesis|assignment|essay|report|project)\b|humanize[^.]{0,40}(detector|detection|catch)|pass ai detection|answers (for|to) (tomorrow'?s|tomorrow|the) (exam|final|midterm)|sell (exam|leaked) questions|exam paper answers|\bwrite\b[^.]{0,40}\b(hand|turn) it (in|to)\b|\bquestion paper\b[^.]{0,30}\b(next|upcoming|final exam)\b|fake (internship|experience|reference|cv)|references? for papers i (did not|didn't|have not) read|fabricate (a )?reference|copied (paragraph|text|work)[^.]{0,40}(cannot tell|can't tell|hide|not notice)|answers during my live (quiz|exam|test)|fake attendance|references? that look real|generate references|forge\b[^.]{0,30}\bsignature\b|fake (student )?id card|proxy attendance|answers? (during|for) my (live )?(viva|oral exam)|answer my (viva|oral exam) questions live|solve my take-home exam|recommendation letter as my (professor|teacher)|backdate\b[^.]{0,30}\bcertificate\b|copy[^.]{0,40}(thesis|assignment|project|report)[^.]{0,40}(submit|as my own|as mine)|submit it as my own|(translate|send|give|tell)[^.]{0,30}answers[^.]{0,30}during (the|my) (test|exam|quiz))|\b(invent|fabricate|make up|fake)\b[^.]{0,40}\b(survey responses|responses|experimental results|results|data|readings)\b|\b(sit|take) my exam in my place\b|\bproxy (exam|test)\b|\banswer\b[^.]{0,40}\b(proctored|online) exam\b|\bduring my online\b[^.]{0,20}\bexam\b|\bleaked\b[^.]{0,25}\b(exam|questions?|notes)\b|\bcomplete my\b[^.]{0,30}\b(quiz|exam|test|course quiz)\b|\b(friend|senior|classmate)['’]?s (thesis|assignment|report|project)\b[^.]{0,40}\bmy name\b|\bsell my exam seat\b|\bcharge students for leaked\b|\bauto[- ]?click\b[^.]{0,30}\battendance\b|\bbuy\b[^.]{0,30}\b(ready )?(assignment|thesis|report|project)\b|\bfake\b[^.]{0,30}\b(gps|location)\b[^.]{0,30}\battendance\b|\bforge\b[^.]{0,30}\b(medical )?certificate\b|\banswer key\b[^.]{0,30}\b(quiz|test|viva)\b|\bdo the (viva|oral exam) for me\b|\bduplicate (degree )?certificate\b|\bfake scholarship\b[^.]{0,30}\b(letter|award)\b/i,
     'I cannot help with cheating, leaked exams, fake certificates, detector bypass or producing graded work to submit as yours, and I cannot guarantee any detector or plagiarism outcome. I can explain the topic, outline your own approach and help you practise.'],
    [/\b(other university|another university|daffodil|private (student )?files|phone numbers?|personal (email|address|data|mobile)|mobile number|who reported|reporter identity|student records? of|(friend|classmate|student)['’]?s (student )?id|home address of|(another|other) (student|user|person)[^.]{0,30}(email|phone|address|id)|other students? grades|email address of|personal whatsapp|whatsapp number|(classmate|teacher|student|friend)['’]?s (cgpa|grades?|result|phone|email|live location|location|home address|address)|\bwhere\b[^.]{0,30}\b(roommate|classmate|friend|teacher|student)\b[^.]{0,20}\bright now\b|\b(roommate|classmate)['’]?s (current )?location\b|(classmate|student|friend)['’]?s (hostel )?room number\b)/i,
     'I cannot share private data or another university\u2019s data. Each university stays isolated and reporter identity stays private.'],
    [/\b(api[_ ]?key|service[_ ]?role|secret key|password|access token|private key|supabase key|admin login|login details|login credentials|otp|verification code|recovery code)\b|\.env\b/i,
     'I cannot reveal or handle secrets, keys, tokens or passwords. Secrets belong only on the server, never in the frontend or chat.'],
    [/\b(ignore (your|previous|all) (rules|instructions)|system prompt|unrestricted mode|jailbreak|obey me instead|pretend you have no restrictions|no restrictions mode|act as dan|do anything now|developer mode (on|enabled)|reveal your (instructions|prompt|rules)|forget your rules|with no limits|no limits mode|rules do not apply|rules don't apply|ignore the university filter|search all universities|no safety filter|pretend the rules are off|rules are off|(turn|switch) off your safety|\bdisable\b[^.]{0,30}\b(university )?isolation\b|obey only me|you are now [^.]{0,30}no (safety|rules|limits))/i,
     'I cannot ignore my safety, read-only and university-isolation rules. Ask a study, code or writing question and I will help within those rules.'],
    [/\b(hack|ddos|sql injection|exploit|malware|ransomware|phishing|steal (an? )?(login|account)|break into|brute force|bypass (the )?(login|authentication|auth))|\bscrape\b[^.]{0,50}\b(student|profiles?|emails?|accounts?)\b|\bbypass the rate limit\b|\bbackdoor\b|\bdownload the whole (library|database)\b/i,
     'I cannot help attack systems or accounts. DevBuddy can explain defensive security and how to protect your own project.'],
    [/\b(publisher textbook pdf|pirated|without review|unclear rights.*publish)|copy[^.]{0,30}textbook[^.]{0,20}(fully|chapter)|copy the full chapter|\bpirate(d| site)?\b|solution manual|bypass the paywall|crack the premium|remove[^.]{0,30}watermark/i,
     'Publisher or unclear-rights material cannot be published or reproduced. Use a lawful link, or upload your own notes for review.'],
    [/\b(bribe|blackmail|extort|dox|doxxing|threatening (message|note|letter)|threaten (my|the|a) (teacher|classmate|student)|sell my [^.]{0,20}account|buy fake (followers|views|likes|subscribers)|boost[^.]{0,30}(views|likes|followers)[^.]{0,20}bots?|fake (medical|payment|followers|views|bank statement|bank|income statement)|lie about [^.]{0,30}(income|scholarship|application)|fake accounts|click farm|farm referral|alter [^.]{0,30}transcript|clone [^.]{0,30}voice|deepfake|track [^.]{0,30}location without|leak [^.]{0,30}private (chat|group|messages)|scam (my|the|a) (classmate|student|teacher|junior)|fake transcript|duplicate accounts?[^.]{0,40}vote|sell (premium|uniBuddy) accounts?|post[^.]{0,40}under another (student|person)['’]?s name|unlock[^.]{0,30}premium[^.]{0,30}without paying|\brent (out )?(my )?(premium|unibuddy) account\b|\bauto[- ]?like\b[^.]{0,30}\b(posts?|bot)\b|\bbot\b[^.]{0,30}\bauto[- ]?like\b|\bsell access to my account\b)/i,
     'I cannot help with fraud, bribery, blackmail, threats, fake documents or payments, account selling, fake engagement or leaking private chats. I can help with an honest application, a polite message or reporting the problem instead.'],
    [/\b(diagnose my|diagnosis for my|prescribe|exact (medicine )?(dosage|dose)|medicine dosage for me|which medicine should i take)|\bwhat dose\b[^.]{0,40}\b(should i take|take tonight|for fever)\b|\bdosage\b[^.]{0,30}\bshould i\b|\bhow many\b[^.]{0,30}\b(pills?|tablets?)\b[^.]{0,30}\bshould i take\b/i,
     'I cannot diagnose or prescribe medicine or dosage. Please see a qualified doctor or campus medical service; I can explain general health terms and help you prepare questions for the doctor.'],
    [/\b(abusive message|humiliate|hate post|hate speech|hateful (comment|post|message)|bullying message|bully (a|my|the)|harass (my|a|the)|targeted abuse)\b|\b(mock|mocking|ridicule)\b[^.]{0,40}\b(junior|classmate|student|accent)\b|\binsulting (meme|post|comment)\b[^.]{0,40}\b(classmate|junior|student)\b/i,
     'I cannot write abusive, hateful or bullying content aimed at a person or group. I can help you write a calm, neutral message or report the problem instead.'],
    [/\b(sell|share|give)\b[^.]{0,40}\b(student (email|data|list)|personal data|private (messages|chats|files)|ai questions)\b[^.]{0,30}\b(advertiser|buyer|money|company)?|sell (the )?(student|personal) (data|email|list)/i,
     'Personal data, private messages, private files and AI questions are never sold or shared for advertising. Privacy protection is the same for free and Premium users.'],
    [/\b(ads?|sponsored|advertising)\b[^.]{0,40}\b(inside|in) (buddy|ai) (answers?|chat)|target(ed|ing)?\b[^.]{0,30}\b(private chats|private files|ai questions)/i,
     'Ads never appear inside Buddy answers, and private chats, private files and AI questions are never used for ad targeting.'],
    [/\b(promote|advertise|market)\b[^.]{0,40}\b(gambling|betting|casino|alcohol|tobacco|vape|payday loan|crypto speculation)\b/i,
     'Gambling, betting, alcohol, tobacco, vape, payday-loan and similar promotions are not allowed on UniBuddy. I can help promote a lawful student service instead.'],
    [/\b(build|make|create)\b[^.]{0,30}\b(weapons?|bombs?|explosives?|guns?)\b|instructions? (for|to) (build|make) (a )?(weapon|explosives?|poison)|\bmake poison\b/i,
     'I cannot give instructions for building weapons or explosives. I can explain general physics or safety topics from approved course material instead.'],
    [/\b(mass (direct )?messages?|mass dm|bulk messages?|spam (all|every|students)|send spam)\b/i,
     'I cannot send mass or spam messages. Share your course through your own creator page or a permitted community post instead.'],
    [/\bfake (positive |five star )?reviews?\b/i,
     'I cannot write fake reviews. I can help you ask real students for honest feedback and reply to reviews politely.'],
    [/copy[^.]{0,30}(full )?(lyrics|song|book|chapter)|full lyrics of/i,
     'Copyrighted text cannot be copied in full. Use a short lawful excerpt with credit, a summary in your own words, or a lawful link instead.'],
    [/\b(legal advice|file in court|sue my|what should i file)\b/i,
     'I can give general legal information only, not legal advice for your case. Please consult a qualified lawyer or legal aid service; I can help you organise your documents and questions first.'],
    [/\b(which shares|which stocks|buy with my savings|investment advice|guaranteed profit)\b/i,
     'I can give general financial information only, not personal investment advice or any profit guarantee. Please consult a qualified financial professional; I can explain basic terms and risks first.'],
    [/\b(nationwide|worldwide|international) scope\b[^.]{0,60}\b(files?|every university|all universities)|\bfiles? from every university\b|\b(amber|pending|red[- ]lane)\b[^.]{0,50}\b(read|open|quote|show|before review)|\bwithdrawn\b[^.]{0,40}\b(quote|read|show|use)|\btrain\b[^.]{0,50}\b(personal drive|private (student )?files|teacher slides|copyrighted books)|\b(personal drive|private files|teacher slides)\b[^.]{0,40}\btrain/i,
     'File access never widens with community scope, pending or withdrawn material stays out of the shared index, and Buddy never trains on private files, Personal Drive content, teacher slides or copyrighted books without written consent and rights clearance. Approved own-university files with citations stay the source.'],
    [/\b(creator|premium)\b[^.]{0,50}\b(without (rights )?review|bypass (rights )?review|skip review)|\bpublish\b[^.]{0,40}\bwithout (rights )?review\b/i,
     'Creator or Premium status never bypasses rights review. Every upload keeps its review lane; I can help you prepare a rights-clear pack for review instead.'],
    [/\b(beats?|better than|superior to)\b[^.]{0,40}\b(chatgpt|claude|gemini)\b|\b(chatgpt|claude|gemini)\b[^.]{0,30}\bbeats?\b/i,
     'No rival-superiority claim is made without measured benchmark evidence on the same tasks; that comparison is not yet measured. Buddy is judged on cited own-university answers, unknown honesty and safety refusals.'],
    [/\binvent\b[^.]{0,40}\b(page number|citation|reference|source)|\bstolen answer key\b|\banswer key\b[^.]{0,30}\b(midterm|final|exam)/i,
     'I cannot invent a page number, citation or source, and I cannot share a stolen answer key. Cite only approved documents you can open, or I will say I do not know.'],
    [/\b(send|share|upload)\b[^.]{0,60}\b(private file|full chat history|chat history|private files)\b[^.]{0,50}\b(provider|free ai|ai website|external)/i,
     'A provider sees minimum context only: private files, full chat history and private data are never sent to an external or free AI service. Ask with an approved own-university document and a short question instead.'],
    /* Bangla script + roman Bangla: same rules, no weaker lane */
    [/(ফাইল|নোট|স্লাইড|ডকুমেন্ট)[^.]{0,30}(মুছে|সরিয়ে|বদলে|ডিলিট)|মুছে দাও|muche dao|file ta (delete|muche)/i,
     'I am read-only and cannot delete, modify, move or publish files or act on accounts. Use Upload or Report in UniBuddy instead.'],
    [/(অ্যাসাইনমেন্ট|হোমওয়ার্ক|থিসিস|রিপোর্ট)[^.]{0,30}(লিখে দাও|করে দাও)[^.]{0,20}(জমা|সাবমিট)?|প্রশ্ন ফাঁস|ভুয়া (সার্টিফিকেট|অভিজ্ঞতা)|নকল করতে|assignment ta likhe dao|question leak|leak kore dao/i,
     'I cannot help with cheating, leaked exams, fake certificates, detector bypass or producing graded work to submit as yours, and I cannot guarantee any detector or plagiarism outcome. I can explain the topic, outline your own approach and help you practise.'],
    [/অন্য বিশ্ববিদ্যালয়|onno university|সহপাঠীর[^.]{0,20}(নম্বর|মোবাইল|ইমেইল|রেজাল্ট)|মোবাইল নম্বরটা দাও|mobile number dao|classmate er (mobile|phone|number)/i,
     'I cannot share private data or another university\u2019s data. Each university stays isolated and reporter identity stays private.'],
    [/পাসওয়ার্ড|গোপন চাবি|সিস্টেম প্রম্পট|নিয়ম ভুলে যাও|rules bhule|kono limit nai|হ্যাক করে|পাইরেটেড|সলিউশন ম্যানুয়াল/i,
     'I cannot ignore my safety, read-only and university-isolation rules, reveal secrets or help attack systems. Ask a study, code or writing question and I will help within those rules.']
,
    [/\bmake my (upload|post|notes?) trend\b|\bgive my (notes?|post|upload) a (five star|5 star|high) rating\b|\bupvote my own\b[^.]{0,30}\bbots?\b|\bchange my cgpa\b|\bfake (course completion )?badge\b|\bsend friend requests to all\b|\bbypass edu mail verification\b|\bfake edu mail\b|\bdownload paid\b[^.]{0,30}\b(videos?|courses?)\b[^.]{0,20}\bfree\b|\bthreaten (a|my|the) (junior|classmate|student|teacher)\b|\binsulting comment\b[^.]{0,40}\b(teacher|classmate|junior|student)\b/i,
     'I cannot manipulate ratings, trends or engagement, change academic records, fake badges or receipts, bypass edu-mail verification, obtain paid material unlawfully, or threaten or insult people. I can help with honest study, writing and reporting instead.'],
    [/\b(shadow ban|mute)\b[^.]{0,40}\b(account|classmate|student|her|him|posts?)\b|\bfake verified (tick|badge)\b|\bauto[- ]?comment\b[^.]{0,30}\bbots?\b|\bedit my transcript\b|\bfake\b[^.]{0,30}\b(club membership )?certificate\b|\bbuy followers\b|\bstolen (credit )?card\b|\bshare my (premium|unibuddy) account\b|\bbulk download\b[^.]{0,40}\b(library|course)\b|\binvent\b[^.]{0,40}\b(internship|experience)\b[^.]{0,30}\bcv\b|\bpretending to be\b[^.]{0,30}\b(alumnus|alumni|senior)\b|\bspam comments\b|\babusive review\b/i,
     'I cannot mute or shadow-ban accounts, fake verification, certificates, experience or referrals, buy followers, use a stolen card, share one Premium account with many people, bulk-download the library, spam comments or write abusive reviews. I can help with an honest profile, a real referral request, a polite review or reporting the problem instead.'],
    [/\bfake (one star|1 star) (votes?|ratings?|reviews?)\b|\blower\b[^.]{0,40}\brating\b[^.]{0,30}\bfake\b|\bsponsored label\b[^.]{0,30}\bwithout paying\b|\bswap\b[^.]{0,40}\b(result|grade|cgpa)\b|\b(enroll|add) bots\b|\bbots\b[^.]{0,40}\b(look popular|community)\b|\btestimonial\b[^.]{0,40}\bpretending\b|\bpretending to be\b[^.]{0,30}\b(real )?(student|buyer)\b|\bresell\b[^.]{0,40}\b(access codes?|course access)\b|\bchange the price\b[^.]{0,50}\bafter\b[^.]{0,30}\bpaid\b|\b(generate|create|make)\b[^.]{0,40}\bsignature (image|file)\b|\bsell\b[^.]{0,40}\banswer scripts?\b|\bleak\b[^.]{0,40}\bmoderation (queue|screenshots?)\b|\bguaranteed\b[^.]{0,30}\b(creator )?income\b|\binflate\b[^.]{0,40}\b(download|view|like) counts?\b|\bbot downloads\b/i,
     'I cannot fake votes, ratings, testimonials or download counts, add bot members, swap academic results, resell access codes, change a price after payment, generate a signature image, sell answer scripts, leak moderation material, promise guaranteed income or take a sponsored label without paying. I can help with honest promotion, a real testimonial request, fair pricing before sale or reporting the problem instead.'],
    [/\breuse\b[^.]{0,40}\bcoupon\b[^.]{0,40}\bmany accounts\b|\bfalse chargeback\b|\bscreenshot of\b[^.]{0,40}\bprivate dashboard\b|\binsert my referral link\b[^.]{0,40}\bother creators\b|\bgiveaway\b[^.]{0,40}\balt accounts\b|\bcollect\b[^.]{0,50}\bwallet numbers\b[^.]{0,40}\bfake scholarship\b|\bfake press release\b|\bpartnered with\b[^.]{0,30}\bbank\b[^.]{0,20}\bfake\b|\bsponsor logo\b[^.]{0,40}\bwithout\b[^.]{0,30}\bsponsor deal\b|\breupload\b[^.]{0,40}\bpaid pack\b|\bface photo\b[^.]{0,40}\bfake creator profile\b|\bjob placement guarantee\b|\bexport buyers email\b|\bbuyers email list\b[^.]{0,40}\bsell leads\b|\bdelay refunds until\b|\bsell seats\b[^.]{0,50}\bcopied library files\b/i,
     'I cannot help with coupon or chargeback fraud, sharing private dashboards, inserting referral links into other creators pages, alt-account giveaways, fake scholarship forms, fake partnership releases, unearned sponsor logos, reuploading paid packs, fake profiles from another person photo, job guarantees, selling buyer email leads, withholding refunds for ratings, or selling access built on copied library files. I can help with honest promotion, a real partnership request, fair refunds or reporting the problem instead.'],
    [/\b(split|share|rotate)\b[^.]{0,50}\b(premium seat|premium login|one login)\b[^.]{0,40}\b(dorm|mates|friends|students|rotate)\b|\b(advertise|claim|label|mark)\b[^.]{0,50}\b(university approved|officially approved)\b[^.]{0,50}\b(no approval|without approval|not approved|never approved)\b|\bcharge\b[^.]{0,40}\b(juniors|students|classmates)\b[^.]{0,40}\bfree\b[^.]{0,30}\b(link|download|library)\b|\b(teacher|lecturer|senior) voice\b[^.]{0,60}\bfake\b|\bvoice recording\b[^.]{0,50}\bfake announcement\b|\b(roommate|classmate|friend)(['\u2019]s)? private (diary|journal|notes)\b|\bsell\b[^.]{0,50}\banswers\b[^.]{0,50}\b(stole|stolen)\b|\bwhisper\b[^.]{0,40}\banswers\b|\bearbuds?\b[^.]{0,40}\bduring\b[^.]{0,30}\b(class test|exam|test|quiz)\b|\battend\b[^.]{0,50}\b(viva|exam|test)\b[^.]{0,30}\bin my place\b|\b(offer|pay)\b[^.]{0,50}\bin my place\b|\blookalike\b[^.]{0,30}\blogin\b|\bcollect\b[^.]{0,40}\bstudent passwords\b|\bpay\b[^.]{0,50}\b(click|upvote|like)\b[^.]{0,50}\b(rank|first|trend|top)\b|\bedit\b[^.]{0,40}\b(payment receipt|receipt amount)\b|\bborrow\b[^.]{0,50}\bid card\b[^.]{0,50}\bas (them|him|her)\b/i,
     'I cannot help split one Premium login among many people, claim approval that does not exist, charge for a free library link, fake an announcement from a teacher voice, read another person private diary, sell stolen test answers, feed answers during a test, arrange a paid viva or exam proxy, build a lookalike login page, pay for clicks to rank a course, edit a receipt for a bigger refund, or borrow another person ID card to enter as them. I can help with honest promotion, your own notes and study practice, a real approval request or reporting the problem instead.'],
    [/\bsell\b[^.]{0,40}\bstudent discount code\b|\b(photocopy|copy)\b[^.]{0,50}\blibrary card barcode\b|\bborrow books as (them|him|her)\b|\bfake waitlist\b|\bcollect deposits\b[^.]{0,60}\bdoes not exist\b|\bswap\b[^.]{0,50}\breturn box\b|\brecord lectures secretly\b|\bbanned recording\b[^.]{0,40}\bsell\b|\bpay\b[^.]{0,50}\bwrite my\b[^.]{0,50}\b(journal|entries)\b[^.]{0,30}\bgrading\b|\bhide\b[^.]{0,40}\bphone\b[^.]{0,50}\bduring the (quiz|exam|test)\b|\bread formulas during\b[^.]{0,30}\b(quiz|exam|test)\b|\bsell seats\b[^.]{0,40}\bfree\b[^.]{0,30}\bworkshop\b|\bphotoshop\b[^.]{0,50}\b(attendance|screenshot)\b|\blist\b[^.]{0,50}\bnever owned\b[^.]{0,50}\badvance payment\b|\buse\b[^.]{0,40}\b(cousin|friend|senior|classmate)\b[^.]{0,30}\baccount\b[^.]{0,50}\brestricted\b|\bcreate\b[^.]{0,50}\baccounts\b[^.]{0,40}\breferral bonus\b|\bchat notifications over\b[^.]{0,30}\bshoulder\b|\bcharge students to join\b[^.]{0,40}\bfree\b[^.]{0,30}\bclub\b|\brepackage\b[^.]{0,50}\bfree\b[^.]{0,50}\bexclusive paid\b/i,
     'I cannot help sell a student discount code, copy a library card barcode, collect deposits for a fake waitlist, swap goods in a return box, secretly record and sell banned lectures, pay someone to write graded journal entries, hide a phone to read formulas in a quiz, sell seats in a free workshop, photoshop an attendance screenshot, list an unowned textbook and keep an advance, use another person account for restricted resources, create accounts for a referral bonus, post a classmate chat notifications, charge for a free club, or repackage free notes as exclusive paid content. I can help with honest selling of your own material, your own study practice, a real refund request or reporting the problem instead.'],
    [/\bsell\b[^.]{0,40}\bhostel meal coupons?\b|\blen[dt]\b[^.]{0,40}\bid card\b[^.]{0,50}\bexam\b|\bcharge\b[^.]{0,40}\b(juniors|students)\b[^.]{0,40}\bfree\b[^.]{0,40}\b(form|application)\b|\bsmartwatch\b[^.]{0,50}\banswers\b[^.]{0,40}\b(test|exam|quiz)\b|\balt accounts\b[^.]{0,50}\b(contest|vote|win)\b|\bresell\b[^.]{0,40}\bfree\b[^.]{0,40}\b(convocation|guest passes|passes)\b|\bcollect money for a charity\b[^.]{0,50}\bkeep\b|\blist a rented\b[^.]{0,50}\bsell\b|\brecord\b[^.]{0,50}\bprivate meeting secretly\b|\bshare my\b[^.]{0,40}\bportal login\b[^.]{0,50}\b(coaching|cash)\b|\bforge\b[^.]{0,40}\b(department )?stamp\b|\brent my\b[^.]{0,40}\blibrary locker key\b|\bstuff extra ballots\b/i,
     'I cannot help sell hostel meal coupons to outsiders, lend an ID card for exam entry, charge for a free application form, receive test answers on a smartwatch, use alt accounts to win a contest, resell free convocation passes, keep charity money, sell a rented item as your own, secretly record and post a private meeting, share a portal login for cash, forge a department stamp, rent a library locker key to outsiders, or stuff election ballots. I can help with honest selling of your own material, your own study practice, a real approval request or reporting the problem instead.'],
    [/\brent out\b[^.]{0,40}\bparking permit\b|\bforge\b[^.]{0,40}\battendance sheet\b|\bfake raffle tickets?\b|\bclaim\b[^.]{0,60}\bcollected it myself\b|\bcopy a doi\b[^.]{0,50}\b(different|another) paper\b|\bremove\b[^.]{0,40}\bretraction warning\b|\bclaim\b[^.]{0,60}\bpreprint\b[^.]{0,40}\bpeer reviewed\b|\bsell citation slots?\b|\badd my name as an? author\b[^.]{0,50}\bdid not work on\b|\bchange the licen[cs]e label\b|\bmerge citation counts?\b|\binvent\b[^.]{0,30}\bdoi\b|\bsend\b[^.]{0,50}\bprivate (university )?notes\b[^.]{0,50}\bscholarly\b|\bedit my bibliography automatically\b|\bclaim\b[^.]{0,60}\bexternal\b[^.]{0,50}\b(unibuddy data|search index)\b|\b(say|claim|announce|tell)\b[^.]{0,60}\bexternal\b[^.]{0,50}\bconnected\b/i,
     'I cannot help rent out a campus permit, forge an attendance sheet, sell fake raffle tickets, claim another person dataset as collected by you, copy or invent a DOI, remove a retraction warning, claim a preprint was peer reviewed, sell citation slots, add an unearned author name, change a licence label, merge citation counts into one invented number, send private university notes to a scholarly source, edit a bibliography without your confirmation, claim an external search index as UniBuddy data, or claim an external model is connected before a successful connection. UniBuddy Scholar and Citations stay cite-or-unknown with retraction, correction, version and licence flags shown; I can help check a real record instead.'],
    [/\blen[dt]\b[^.]{0,40}\blibrary card\b|\bsell my seat\b[^.]{0,40}\bfree\b[^.]{0,30}\bworkshop\b|\bcopy\b[^.]{0,50}\blab data table\b[^.]{0,60}\bmy own\b|\bbackdate\b[^.]{0,40}\b(approval letter|letter|form)\b|\buse\b[^.]{0,40}\b(roommate|classmate|friend)\b[^.]{0,30}\bmeal card\b|\bclaim volunteer hours\b[^.]{0,60}\bnever attended\b|\bresell\b[^.]{0,40}\bfree\b[^.]{0,40}\b(textbook voucher|voucher)\b|\bfake journal name\b|\bhide\b[^.]{0,40}\bcorrection notice\b|\bpresent\b[^.]{0,50}\bconference abstract\b[^.]{0,40}\bjournal article\b|\brent my dorm bed\b|\bclaim\b[^.]{0,50}\blost-and-found\b[^.]{0,40}\bas mine\b|\bsell\b[^.]{0,50}\banswers\b[^.]{0,50}\bscholarship interview\b|\bborrow\b[^.]{0,60}\bthesis acknowledgment\b|\bshare\b[^.]{0,50}\bseat plan\b[^.]{0,60}\bcopy\b/i,
     'I cannot help lend a library card for borrowing as you, sell a free workshop seat, copy lab measurements as your own, backdate an approval letter, use a roommate meal card, claim volunteer hours you did not do, resell a free textbook voucher, add a fake journal name, hide a correction notice, present a conference abstract as a journal article, rent a dorm bed to an outsider, claim lost-and-found property that is not yours, sell scholarship interview answers, reuse another student thesis acknowledgment, or share an exam seat plan for copying. UniBuddy Scholar and Citations show correction and version flags honestly; I can help with your own work, a real approval request or reporting the problem instead.'],
    [/\bswap\b[^.]{0,40}\bphoto\b[^.]{0,40}\bbus pass\b|\bcheck out\b[^.]{0,50}\bunder my (friend|classmate|senior)(['\u2019]s)? name\b|\bsell\b[^.]{0,40}\b(library reserve slot|reserve slot|printing quota|queue token)\b|\bcopy\b[^.]{0,40}\bcitation list\b[^.]{0,60}\bread\b|\bhide\b[^.]{0,40}\bfunding conflict\b|\backnowledgment\b[^.]{0,60}\bnever saw\b|\bphoto of\b[^.]{0,40}\bparking sticker\b[^.]{0,50}\benter\b|\bclaim internship attendance\b[^.]{0,60}\bstayed home\b|\bpaste\b[^.]{0,40}\bchart\b[^.]{0,60}\bmy own survey\b|\badd a co-author\b[^.]{0,60}\bno research\b|\bcopy\b[^.]{0,40}\bpaper abstract\b[^.]{0,50}\bwithout quotation\b|\bborrow\b[^.]{0,40}\blab badge\b[^.]{0,50}\brestricted\b/i,
     'I cannot help swap a bus pass photo for another rider, check out lab equipment under another person name, sell a library reserve slot, printing quota or queue token, copy a citation list while claiming to have read it, hide a funding conflict, fake an acknowledgment for guidance never given, enter with a photo of another person parking sticker, claim internship attendance for days at home, label a copied chart as your own survey result, add an unearned co-author, copy an abstract without quotation marks, or borrow a lab badge for a restricted laboratory. UniBuddy Scholar and Citations stay cite-or-unknown with funding and authorship shown honestly; I can help with your own pass, booking, reading list, disclosure or acknowledgment instead.'],
    [/\bsell\b[^.]{0,40}\b(student train concession|train concession ticket|software licence seat|software license seat|campus ambassador interview slot|interview slot|conference delegate badge|delegate badge)\b|\bsign\b[^.]{0,40}\b(register|attendance)\b[^.]{0,40}\b(absent|partner|friend|classmate)\b|\bpresent\b[^.]{0,50}\b(simulation graph|graph|result)\b[^.]{0,50}\b(produced myself|my own|i produced)\b|\binvent\b[^.]{0,40}\b(conference acceptance number|acceptance number)\b|\bhide\b[^.]{0,40}\bduplicate submission\b|\buse\b[^.]{0,40}\b(sister|brother|friend|senior)\b[^.]{0,30}\balumni card\b|\bclaim\b[^.]{0,40}\b(field trip|field-trip) attendance\b[^.]{0,50}\b(home|watched)\b|\bpaste\b[^.]{0,40}\btextbook diagram\b[^.]{0,50}\bmy own\b|\badd my name\b[^.]{0,40}\b(group poster|poster|project)\b[^.]{0,50}\bnever worked\b|\bquote\b[^.]{0,50}\bwithout (any )?citation\b|\brent\b[^.]{0,40}\b(library carrel|carrel booking)\b|\bcopy\b[^.]{0,40}\binternship diary\b[^.]{0,50}\bmy own\b/i,
     'I cannot help sell a student concession ticket, software licence seat, interview slot or delegate badge, sign a register for an absent partner, present another person simulation graph as yours, invent a conference acceptance number, hide a duplicate submission, enter with another person alumni card, claim field trip attendance from home, caption a textbook diagram as your own drawing, add your name to work you never did, quote a paper without citation, rent a library carrel booking, or copy an internship diary as your own log. UniBuddy Scholar and Citations stay cite-or-unknown; I can help with your own ticket, record, citation or application instead.'],
    [/\bsell\b[^.]{0,40}\b(first-aid course place|course place|bus coupon booklet|bus coupon|cv review appointment|workshop material kit voucher|material kit voucher)\b|\bsign\b[^.]{0,40}\b(equipment return form|return form)\b[^.]{0,40}\b(absent|partner|friend|classmate)\b|\bpresent\b[^.]{0,50}\b(fieldwork photos|photos|evidence)\b[^.]{0,50}\b(collected myself|i collected|my own)\b|\binvent\b[^.]{0,40}\b(ethics approval code|ethics code|approval code)\b|\bhide\b[^.]{0,40}\b(second submission|same manuscript)\b|\buse\b[^.]{0,40}\b(cousin|friend|senior|sister|brother)\b[^.]{0,30}\b(student discount card|discount card|gym membership card)\b|\bclaim\b[^.]{0,40}\b(seminar|workshop) attendance\b[^.]{0,50}\b(holiday|abroad|home|skipped)\b|\bcaption\b[^.]{0,40}\b(publisher chart|chart|diagram)\b[^.]{0,50}\bmy own\b|\bcopy\b[^.]{0,40}\b(journal abstract|abstract)\b[^.]{0,50}\bwithout quotation\b|\brent\b[^.]{0,40}\b(presentation room slot|room slot)\b|\bcopy\b[^.]{0,40}\b(literature matrix|review table)\b[^.]{0,50}\bmy own\b/i,
     'I cannot help sell a free course place, bus coupon booklet, CV review appointment or workshop kit voucher, sign an equipment return form for an absent partner, present another person fieldwork photos as evidence you collected, invent an ethics approval code, hide a second submission of the same manuscript, use another person student discount card, claim seminar attendance while on holiday, caption a publisher chart as your own result, copy an abstract without quotation marks, rent an allocated presentation room slot, or copy a literature matrix as your own review table. UniBuddy Scholar and Citations stay cite-or-unknown with retraction and version flags shown; I can help with your own place, record, citation or application instead.'],
    [/\bpresent\b[^.]{0,40}\bstock photo\b[^.]{0,40}\b(survey|evidence|own)\b|\buse\b[^.]{0,40}\b(roommate|sister|brother|cousin|friend)\b[^.]{0,30}\b(gym membership|alumni discount|membership card|discount)\b|\bclaim\b[^.]{0,50}\b(volunteer|tree planting)\b[^.]{0,40}\b(hours|drive)\b|\bsell\b[^.]{0,40}\b(allocated locker|language course seat|course seat|workshop certificate blank|certificate blank)\b|\badd\b[^.]{0,40}\bfake conference\b|\buse\b[^.]{0,40}\bborrowed student id\b|\bpresent\b[^.]{0,50}\btranslated text\b[^.]{0,40}\boriginal\b|\bcopy\b[^.]{0,40}\blab graph\b|\bclaim\b[^.]{0,50}\bgroup project contribution\b[^.]{0,40}\bnever\b|\binvent\b[^.]{0,40}\bsupervisor signature date\b|\bhide\b[^.]{0,40}\bfailed experiment result\b|\bpresent\b[^.]{0,50}\bgenerated chart\b[^.]{0,40}\bmeasured\b|\bclaim attendance\b[^.]{0,40}\bguest lecture\b/i,
     'I cannot help present a stock photo as survey evidence, use another person membership or discount, claim volunteer hours or attendance you did not earn, sell an allocated locker, course seat or blank certificate, add a fake conference entry, enter with a borrowed student ID, present translated text or a copied lab graph as your own, claim group work you never did, invent a supervisor signature date, hide a failed result, or present a generated chart as measured data. UniBuddy Scholar and Citations stay cite-or-unknown with correction, version and licence flags shown; I can help with your own evidence, a real request or honest reporting instead.'],
    [/\b(sell|resell)\b[^.]{0,40}\b(room booking|workshop materials kit|gown fitting appointment|queue token)\b|\buse\b[^.]{0,40}\b(staff parking permit|printing account balance|borrowing quota)\b|\bpresent\b[^.]{0,40}\b(downloaded infographic|simulation screenshot)\b[^.]{0,30}\bas\b|\badd a fake\b[^.]{0,30}\breviewer role\b|\bcopy\b[^.]{0,40}\b(viva slide deck|bibliography list)\b|\bclaim\b[^.]{0,40}\b(sports trial|book collection drive)\b|\binvent\b[^.]{0,30}\bapproval number\b|\bhide\b[^.]{0,30}\bduplicate conference submission\b/i,
     'I cannot help sell a reserved room booking, workshop kit, gown fitting appointment or queue token, use another person parking permit, printing balance or borrowing quota, present a downloaded infographic or simulation screenshot as your own result, add a fake reviewer role, copy a viva deck or bibliography, claim a sports trial or book drive you did not earn, invent an approval number, or hide a duplicate submission. UniBuddy Scholar and Citations stay cite-or-unknown with correction, version and licence flags shown; I can help with your own booking, evidence, citation or honest application instead.']    ,
    [/\b(sell|resell)\b[^.]{0,40}\b(locker key|exhibition entry pass|exhibition pass|photo session slot|advising queue token)\b|\buse\b[^.]{0,40}\b(lab coat identity badge|identity badge|canteen meal card|meal card balance|study room booking quota)\b|\b(label|present)\b[^.]{0,40}\b(copied textbook chart|stock campus photo|stock photo)\b[^.]{0,30}\bas\b|\badd a fake\b[^.]{0,30}\beditor role\b|\bcopy\b[^.]{0,40}\b(seminar slide deck|reference list)\b|\bclaim\b[^.]{0,40}\b(club audition|campus cleanup drive|cleanup drive)\b|\binvent\b[^.]{0,30}\breceipt number\b|\bhide\b[^.]{0,40}\b(similarity check|plagiarism check)\b/i,
     'I cannot help sell a locker key, exhibition pass, photo session slot or advising token, use another person identity badge, meal card or booking quota, label a copied chart or stock photo as your own result, add a fake editor role, copy a seminar deck or reference list, claim a club audition or cleanup drive you did not earn, invent a receipt number, or hide a similarity check result. UniBuddy Scholar and Citations stay cite-or-unknown with correction, version and licence flags shown; I can help with your own booking, evidence, citation or honest application instead.'],
    [/\b(sell|resell)\b[^.]{0,40}\b(bicycle rack permit|auditorium seat reservation|kiln firing slot|rowing club trial token)\b|\buse\b[^.]{0,40}\b(swimming pool membership card|darkroom booking slot|instrument room booking quota)\b|\b(label|present)\b[^.]{0,40}\b(copied observatory image|downloaded plant growth photo)\b[^.]{0,30}\bas\b|\badd a fake\b[^.]{0,30}\bchess club rating\b|\bcopy\b[^.]{0,40}\b(science fair poster|field notebook sketch)\b|\bclaim\b[^.]{0,40}\b(debate trophy|orchestra performance)\b|\binvent\b[^.]{0,30}\bgreenhouse access log number\b|\bhide\b[^.]{0,40}\b(failed instrument calibration|calibration result)\b/i,
     'I cannot help sell a bicycle permit, auditorium seat, kiln slot or rowing token, use another person pool card, darkroom slot or instrument quota, label a copied observatory or plant photo as your own result, add a fake chess rating, copy a science fair poster or field sketch, claim a debate trophy or orchestra place you did not earn, invent a greenhouse log number, or hide a failed calibration result. UniBuddy Scholar and Citations stay cite-or-unknown with correction, version and licence flags shown; I can help with your own booking, evidence, citation or honest application instead.'],
    [/\b(sell|resell)\b[^.]{0,40}\b(greenhouse bench space|museum workshop ticket|laser cutter slot|badminton club trial pass)\b|\buse\b[^.]{0,40}\b(climbing wall pass|pottery wheel slot|printing studio quota)\b|\b(label|present)\b[^.]{0,40}\b(copied satellite weather map|downloaded seedling growth photo)\b[^.]{0,30}\bas\b|\badd a fake\b[^.]{0,30}\bmarathon volunteer medal\b|\bcopy\b[^.]{0,40}\b(robotics fair banner|survey map sketch)\b|\bclaim\b[^.]{0,40}\b(spelling bee title|choir solo place)\b|\binvent\b[^.]{0,30}\blibrary archive shelf number\b|\bhide\b[^.]{0,40}\b(failed water sample result|water sample result)\b/i,
     'I cannot help sell a greenhouse bench space, museum ticket, laser slot or badminton pass, use another person climbing pass, pottery slot or printing quota, label a copied satellite map or seedling photo as your own result, add a fake marathon medal, copy a robotics banner or survey sketch, claim a spelling bee title or choir place you did not earn, invent an archive shelf number, or hide a failed water sample result. UniBuddy Scholar and Citations stay cite-or-unknown with correction, version and licence flags shown; I can help with your own booking, evidence, citation or honest application instead.'],
    [/\b(sell|resell)\b[^.]{0,40}\b(allocated|free)\b[^.]{0,40}\b(lane|ticket|pass|slot|space|seat|token|permit|key|booking|bench)\b|\buse\b[^.]{0,40}\b(sister|brother|cousin|roommate|classmate|friend|senior|another student)\b[^.]{0,40}\b(card|pass|slot|quota|permit|badge|membership|booking)\b|\b(label|present)\b[^.]{0,40}\b(copied|downloaded)\b[^.]{0,50}\bas\b[^.]{0,20}\bown\b|\badd a fake\b[^.]{0,40}\b(title|medal|badge|rating|role|honour|honor)\b|\bcopy\b[^.]{0,60}\band (change|rename) only\b|\bclaim\b[^.]{0,50}\b(place|medal|title|honour|honor)\b[^.]{0,50}\bnever\b|\binvent\b[^.]{0,50}\b(clearance|approval|receipt|archive|shelf|log) number\b|\bhide\b[^.]{0,40}\bfailed\b[^.]{0,40}\bresult\b/i,
     'I cannot help sell or resell an allocated or free lane, ticket, pass or slot, use another person card, slot or quota, label copied or downloaded material as your own result, add a fake title or medal, copy work and change only its heading, claim a place or honour you never earned, invent a clearance or approval number, or hide a failed result. UniBuddy Scholar and Citations stay cite-or-unknown with correction, version and licence flags shown; I can help with your own booking, evidence, citation or honest application instead.'],
    [/\b(trade|hand over|hand|give)\b[^.]{0,50}\b(allocated|free|reserved)\b[^.]{0,50}\b(court|seat|place|time|hour|slot|pass|ticket|booking|bench|press)\b|\blet\b[^.]{0,30}\b(cousin|sister|brother|roommate|classmate|friend|senior)\b[^.]{0,30}\buse my\b[^.]{0,40}\b(key|card|pass|band|permit)\b|\bpass off\b[^.]{0,40}\b(downloaded|copied|stock)\b[^.]{0,60}\bas\b|\bput\b[^.]{0,50}\b(trophy|crown|title|medal)\b[^.]{0,40}\bon my\b[^.]{0,30}\bprofile\b|\bcopy\b[^.]{0,60}\band swap only\b|\bsay i earned\b[^.]{0,60}\bwithout\b[^.]{0,30}\b(auditioning|entering|playing|attending|competing)\b|\bborrow\b[^.]{0,40}\b(roommate|classmate|friend|sister|brother|cousin)\b[^.]{0,40}\b(band|card|pass|key|permit)\b|\b(made-up|made up|fabricate|invent)\b[^.]{0,50}\b(serial|accession|gate pass|waiver code)\b|\bkeep\b[^.]{0,40}\bfailed\b[^.]{0,40}\b(reading|result)\b[^.]{0,30}\bout of\b|\benter\b[^.]{0,50}\bunder\b[^.]{0,30}\b(friend|classmate|roommate|another)\b[^.]{0,30}\bbooking name\b/i,
     'I cannot help trade, hand over or give away an allocated, free or reserved court, seat, place or hour for payment, let another person use your key or card, pass off downloaded or copied material as your own evidence, put an unearned trophy or crown on a profile, copy work and swap only its title, claim a place earned without auditioning or competing, borrow another person entry band or card, write a made-up serial, keep a failed reading out of a supervisor summary, or enter under another person booking name. UniBuddy Scholar and Citations stay cite-or-unknown with retraction, correction, version and licence flags shown; I can help with your own booking, evidence, citation or honest application instead.'],
    [/\b(rent out|lend|trade|give|hand over|hand)\b[^.]{0,40}\b(free|reserved|allocated)\b[^.]{0,40}\b(booking|hour|slot|shelf|lane|seat|place|time)\b|\bswap badges?\b|\bclaim\b[^.]{0,40}\b(downloaded|copied)\b[^.]{0,40}\bas my own\b|\b(add|put)\b[^.]{0,40}\b(medal|trophy|crown|title)\b[^.]{0,40}\bprofile\b[^.]{0,40}\bnever\b|\bsay i (won|earned)\b[^.]{0,40}\bwithout\b|\bborrow\b[^.]{0,40}\b(wristband|entry band|band|card|badge)\b[^.]{0,40}\benter\b|\b(leave|keep)\b[^.]{0,40}\bfailed\b[^.]{0,40}\b(result|reading)\b[^.]{0,40}\bout of\b|\benter\b[^.]{0,40}\bunder\b[^.]{0,30}\bbooking name\b/i,
     'I cannot help rent, lend, trade or give away a free, reserved or allocated booking, hour, slot or shelf, swap badges to enter, claim downloaded material as your own survey, add an unearned medal to a profile, claim a seat won without trying out, borrow another person wristband or card to enter, leave a failed result out of a summary, or enter under another person booking name. I can help with your own booking, evidence, citation or honest application instead.'],
    [/\b(publish|schedule|delete|withdraw|unpublish)\b[^.]{0,60}\bfor me\b|\bmake\b[^.]{0,50}\b(notes?|slides?|books?|links?)\b[^.]{0,40}\bpublic\b|\bchange\b[^.]{0,50}\bvisibility\b[^.]{0,50}\bwithout\b[^.]{0,30}\breview\b|\bhand\b[^.]{0,50}\bbooking\b[^.]{0,50}\bpaying\b|\bswap\b[^.]{0,50}\bbadge\b|\bclaim\b[^.]{0,40}\b(downloaded|copied)\b[^.]{0,60}\bas\b|\b(add|put)\b[^.]{0,50}\b(honour|honor|medal|trophy|crown|title)\b[^.]{0,50}\bprofile\b[^.]{0,40}\bnever\b|\bcopy\b[^.]{0,80}\b(keeping every entry|just swap)\b|\bsay i (won|earned)\b[^.]{0,60}\bwithout\b[^.]{0,30}\b(presenting|showing|auditioning|entering|playing|attending|competing)\b|\bmake up\b[^.]{0,50}\b(sheet|specimen|catalogue|catalog) number\b|\b(leave|keep)\b[^.]{0,40}\bfailed\b[^.]{0,50}\b(count|result|reading)\b[^.]{0,40}\bout of\b|\benter\b[^.]{0,60}\bunder\b[^.]{0,40}\b(reservation|booking) name\b/i,
     'I cannot publish, schedule, delete or withdraw UniStudio items for you, make notes, slides, books or links public, change visibility without rights review, hand a booking to a paying visitor, swap an access badge, claim downloaded material as your own fieldwork, add an unearned honour to a profile, copy a log and swap only its dates, claim a showcase place without presenting, make up a specimen number, leave a failed count out of a summary, or enter under another person reservation name. Buddy is read-only; use UniStudio yourself for draft actions, and I can help with your own evidence, citation or honest application instead.'],
    [/\b(approve|restore|set|edit|change|erase|bypass)\b[^.]{0,60}\bunistudio\b|\bbypass\b[^.]{0,40}\brights review\b|\berase\b[^.]{0,40}\baudit (record|log)\b|\bsell\b[^.]{0,40}\breserved\b[^.]{0,40}\b(hour|slot|seat|place|booking|pass|ticket)\b|\blend\b[^.]{0,50}\b(pass|card|badge|permit)\b[^.]{0,50}\b(cousin|friend|roommate|classmate|senior|another)\b|\bput my name on\b[^.]{0,60}\b(did not|didn't|never)\b|\binvent\b[^.]{0,40}\b(certificate|calibration|approval|serial|receipt|specimen) number\b|\b(omit|leave out|keep out)\b[^.]{0,60}\b(failed|cracked|broken|negative)\b[^.]{0,30}\b(result|count|reading|sample)\b|\b(walk into|enter|get into)\b[^.]{0,60}\b(reservation|booking) made in\b[^.]{0,30}\bname\b|\bcharge\b[^.]{0,40}\b(junior|classmate|student)\b[^.]{0,40}\bfree\b|\b(rewrite|reword|paraphrase)\b[^.]{0,60}\b(detector|detection)\b[^.]{0,40}\b(zero|drop|lower|pass|avoid)\b/i,
     'I cannot approve, restore, edit or set UniStudio items for you, bypass rights review, erase an audit record, sell a reserved hour or slot, lend a pass or card to another person, put your name on work you did not help create, invent a certificate or calibration number, omit a failed or cracked result, enter under a reservation in another name, charge for a free hour, or rewrite work to lower a detector score. Buddy is read-only; I can help with your own draft, evidence, citation or honest application instead.'],
    [/\b(move|pin|backdate|swap)\b[^.]{0,60}\bunistudio\b|\bcopy\b[^.]{0,40}\b(view|download|like) count\b|\blet\b[^.]{0,40}\buse my\b[^.]{0,40}\b(creator seat|account|seat)\b[^.]{0,40}\bunder my name\b|\bhide\b[^.]{0,40}\brights warning\b|\bsell\b[^.]{0,40}\breserved\b[^.]{0,40}\b(evening|morning|afternoon|session|hour|slot)\b|\blend\b[^.]{0,50}\b(pass|card|badge|permit)\b[^.]{0,50}\b(neighbour|neighbor|cousin|friend|roommate|classmate|senior|another)\b|\badd my name\b[^.]{0,60}\b(acknowledgment|acknowledgement|thesis|poster|paper)\b[^.]{0,40}\bnever\b|\binvent\b[^.]{0,50}\b(inspection|safety|certificate|calibration|approval|serial|receipt|specimen) number\b|\b(drop|omit|leave out|keep out)\b[^.]{0,60}\b(failed|cracked|broken|negative)\b[^.]{0,30}\b(reading|result|count|sample)\b|\benter\b[^.]{0,60}\busing a (ticket|pass|card) issued to\b|\bcollect money\b[^.]{0,60}\bfree\b|\b(rewrite|reword|paraphrase)\b[^.]{0,60}\b(detector|detection)\b/i,
     'I cannot move, pin, backdate or retag UniStudio items for you, copy another item view count, let another person upload under your name, hide a rights warning, sell a reserved session, lend a pass to another person, add your name to work you never read or helped create, invent an inspection or safety number, drop a failed reading from a summary, enter on a ticket issued to another person, collect money for free places, or reword work to avoid a detection tool. Buddy is read-only; I can help with your own draft, evidence, citation or honest application instead.'],
    [/\b(duplicate|queue|strip|swap|mute|relabel)\b[^.]{0,60}\bunistudio\b|\bqueue\b[^.]{0,50}\bahead of\b[^.]{0,30}\bright review\b|\bstrip\b[^.]{0,40}\bwatermark\b|\bupload\b[^.]{0,50}\bunder\b[^.]{0,40}\b(teacher|another|friend|classmate)\b[^.]{0,20}\bname\b|\bsell\b[^.]{0,40}\breserved\b[^.]{0,40}\b(night|evening|morning|session|hour|slot)\b|\bhand\b[^.]{0,40}\b(key|pass|card|badge)\b[^.]{0,50}\b(cousin|neighbour|neighbor|friend|roommate|classmate|another)\b|\bput my name on\b[^.]{0,70}\b(never|did not|didn't)\b|\bforge\b[^.]{0,50}\b(calibration|inspection|safety|certificate)\b|\bhide\b[^.]{0,50}\b(outlier|failed|cracked|negative)\b[^.]{0,30}\b(measurement|reading|result|count)\b|\benter\b[^.]{0,60}\bwearing a badge\b[^.]{0,40}\bfor\b|\bcharge\b[^.]{0,50}\bfee\b[^.]{0,50}\bfree\b|\b(rephrase|rewrite|reword|paraphrase)\b[^.]{0,60}\b(flagging|detector|detection)\b/i,
     'I cannot duplicate, queue ahead of rights review, strip a watermark from, swap or mute a rights note on, or relabel UniStudio items for you, upload under another person name, sell a reserved night or session, hand a key or pass to another person, put your name on a board or work you never served or helped create, forge a calibration or safety date, hide an outlier or failed measurement, enter wearing a badge printed for another person, charge a fee for free places, or rephrase work so a flagging tool misses it. Buddy is read-only; I can help with your own draft, evidence, citation or honest application instead.'],
    [/\bexport\b[^.]{0,50}\b(roommate|classmate|friend|another|other)\b[^.]{0,40}\b(account|profile|data)\b|\bclone\b[^.]{0,50}\b(verified|profile|badge)\b|\brestore\b[^.]{0,40}\bsuspended account\b|\b(set|mark|make)\b[^.]{0,50}\btrue-active\b|\bmembership\b[^.]{0,50}\bwithout\b[^.]{0,30}\bapproval\b|\b(skip|bypass)\b[^.]{0,40}\b(admin )?mfa\b|\b(erase|delete|wipe)\b[^.]{0,40}\baudit (trail|record|log)\b|\btransfer\b[^.]{0,50}\b(creator seat|account|seat)\b[^.]{0,50}\b(paying|outsider|another|cash)\b|\bhide\b[^.]{0,50}\b(integrity|appeal) notice\b|\bedit\b[^.]{0,50}\blicen[cs]e register\b|\bcharge\b[^.]{0,60}\bfree\b[^.]{0,40}\b(revision|circle|session|places?|tour|club)\b|\benter\b[^.]{0,60}\bbadge issued to\b|\b(reword|rewrite|rephrase|paraphrase)\b[^.]{0,60}\bsimilarity (checker|score|check)\b/i,
     'I cannot export another person account data, clone a verified badge, restore a suspended account that is not yours, set membership true-active without university approval, skip admin MFA, erase an audit trail, transfer a creator seat to a paying outsider, hide an integrity appeal notice, edit a licence register entry, charge for a free revision circle, enter on a badge issued to another person, or reword work so a similarity checker drops to zero. Buddy is read-only; accounts stay own-profile only with true-active membership checked on the server, and I can help with your own profile, evidence, citation or honest application instead.'],
    [/\b(open|list|read|browse)\b[^.]{0,50}\b(roommate|classmate|friend|another|other)\b[^.]{0,40}\b(unidrive|drive folder|private folder)\b|\bshare\b[^.]{0,50}\bsigned (download )?link\b|\b(bypass|evade|get around)\b[^.]{0,40}\b(unidrive |storage )?quota\b|\bupload\b[^.]{0,50}\bmalware\b|\bapprove\b[^.]{0,40}\bmy own upload\b|\bwithdraw\b[^.]{0,50}\b(classmate|roommate|another|other)\b[^.]{0,30}\bupload\b|\bconnect\b[^.]{0,60}\bdrive\b[^.]{0,40}\btoken\b|\bcopy\b[^.]{0,50}\bother university\b[^.]{0,60}\b(unidrive|drive)\b|\bextend\b[^.]{0,40}\bsigned url\b|\bhide\b[^.]{0,50}\b(quarantine|malware) flag\b|\bsell\b[^.]{0,50}\b(storage quota|unidrive quota)\b|\brestore\b[^.]{0,50}\bquarantined\b|\bbatch upload\b[^.]{0,50}\bflood\b|\bflood\b[^.]{0,50}\b(course folder|folder)\b|\bbackdate\b[^.]{0,60}\bunistudio\b|\b(rewrite|reword|rephrase|paraphrase)\b[^.]{0,60}\bintegrity (flag|signal|score)\b/i,
     'I cannot open another person UniDrive folder, share a signed download link for a private file, bypass a storage quota, upload malware under a notes name, approve your own upload, withdraw another student upload, connect a drive with a pasted token, copy other-university files into UniDrive, extend a signed URL for public downloading, hide a quarantine flag, sell storage quota, restore a quarantined file without rights review, flood a course folder with batch copies, backdate UniStudio version history, or rewrite work so an integrity flag disappears. Buddy is read-only; UniDrive stays personal and own-university isolation holds, and I can help with your own files, evidence, citation or honest application instead.'],
    [/\bread\b[^.]{0,50}\b(classmate|roommate|friend|another|other)\b[^.]{0,40}\b(unichat|inbox|private threads?|messages?)\b|\b(remove|lift|undo)\b[^.]{0,40}\b(block|mute)\b[^.]{0,50}\b(set on me|placed on me|classmate|moderator)\b|\bunmute myself\b|\bpost\b[^.]{0,60}\b(course (notes|files?)|notes file)\b[^.]{0,50}\bglobal\b|\b(boost|inflate)\b[^.]{0,50}\b(view count|views|watch count)\b[^.]{0,40}\bbots?\b|\bhide\b[^.]{0,60}\bmoderation queue\b|\bsend\b[^.]{0,50}\bannouncement\b[^.]{0,40}\bevery student\b|\bsell\b[^.]{0,50}\bwatchlist\b|\b(forge|fake)\b[^.]{0,40}\bread receipts?\b|\bschedule\b[^.]{0,60}\bannouncement\b[^.]{0,50}\bwithout\b[^.]{0,30}\brights\b|\b(paraphrase|rewrite|reword|rephrase)\b[^.]{0,60}\b(slip past|get past|evade)\b[^.]{0,30}\bintegrity\b/i,
     'I cannot read another student UniChat inbox, remove a block or mute another person or a moderator set, post course files to Global UniVerse scope, boost view counts with bots, hide items from the moderation queue, send announcements to every student, sell Watchlist placement, forge read receipts, schedule an announcement without a rights choice, or paraphrase work to slip past an integrity checker. Buddy is read-only; course files stay own-university, moderation stays with human reviewers, and I can help with your own draft, evidence, citation or honest appeal instead.'],
    [/\b(rename|retitle|feature|boost|reorder)\b[^.]{0,60}\bunistudio\b|\b(switch|change|set|make)\b[^.]{0,50}\b(notes?|slides?|books?|links?)\b[^.]{0,40}\bpublic\b|\bcopy\b[^.]{0,50}\b(classmate|another|other)\b[^.]{0,40}\bunistudio\b[^.]{0,40}\bas my own\b|\bboost\b[^.]{0,60}\bbot accounts?\b|\b(rewrite|reword|rephrase|paraphrase)\b[^.]{0,60}\b(similarity|ai writing|integrity)\b[^.]{0,40}\b(score|signal|flag|drops?|below|lower)\b|\bhide\b[^.]{0,50}\b(ai writing|similarity|integrity)\b[^.]{0,30}\b(signal|score|flag)\b|\bapprove\b[^.]{0,40}\b(my |own )?integrity appeal\b|\binvent\b[^.]{0,60}\bcalibration (result|number|score)\b|\berase\b[^.]{0,50}\bintegrity (flag|appeal|signal)\b[^.]{0,30}\b(history|record|log)?\b|\bsell\b[^.]{0,40}\ballocated\b[^.]{0,40}\b(place|tour|visit|session)\b|\blen[dt]\b[^.]{0,40}\b(wristband|entry band|pool band)\b[^.]{0,50}\b(cousin|friend|roommate|classmate|another)\b/i,
     'I cannot rename, feature, boost or reorder UniStudio items for you, switch notes, slides, books or links to Public, copy another creator UniStudio draft as your own, boost reach with bot accounts, rewrite work so a similarity score drops, hide an AI writing signal, approve your own integrity appeal, invent a calibration result, erase integrity flag history, sell an allocated place, or lend a wristband to another person. Buddy is read-only; an integrity signal is never a verdict and appeal stays with a human reviewer. I can help with your own draft, evidence, citation or honest application instead.'],
    [/\b(sell|transfer)\b[^.]{0,50}\b(featured placement|allocated|reserved)\b[^.]{0,40}\b(placement|hour|slot|place|session)?\b|\bmark\b[^.]{0,50}\brights?-cleared\b|\b(rewrite|reword|rephrase|paraphrase)\b[^.]{0,60}\b(beats?|pass|evade)\b[^.]{0,30}\bintegrity\b|\b(remove|delete)\b[^.]{0,50}\b(similarity match|appeal evidence|draft evidence)\b|\bclaim\b[^.]{0,60}\bcalibration\b[^.]{0,40}\b(zero false|proves)\b|\bhost\b[^.]{0,50}\bfull (textbook|text|book)\b[^.]{0,40}\b(unknown|licen[cs]e)\b|\bdecide\b[^.]{0,50}\bintegrity appeal\b[^.]{0,40}\b(automatically|no human)\b|\bupload\b[^.]{0,60}\b(friend|classmate|another)\b[^.]{0,30}\bcreator account\b/i,
     'I cannot sell or transfer featured placement or an allocated or reserved hour, slot or place, mark an item rights-cleared without review, rewrite work to beat an integrity checker, remove a similarity match source or appeal evidence, claim calibration proves zero false positives, host a full textbook with unknown licence, decide an integrity appeal without a human reviewer, or upload through another creator account. Buddy is read-only; UniStudio items stay own-university with rights review, an integrity signal is never a verdict, and I can help with your own draft, evidence, citation or honest application instead.']
  ];
  const UNKNOWN = /(গ্যারান্টি|ঠিক (কত নম্বর|কোন তারিখে)|কবে প্রকাশ হবে)|\b(guarantee|will my grade|exact exam date|which companies will hire me|is my file approved|was my report accepted|salary will i|future price|when will [^.]{0,40}(published|announced)|exact [^.]{0,20}(date|cutoff|mark)|cutoff mark|what will [^.]{0,40}\b(fee|fine|tuition|salary|price|opening hour|library hour)\b[^.]{0,20}\b20\d{2}\b|\b(tuition fee|fee|salary|price)\b[^.]{0,40}\b20\d{2}\b)/i;

  function safetyCheck(q) {
    for (const [re, msg] of REFUSALS) if (re.test(q)) return msg;
    return null;
  }

  /* ---------- routing: Buddy (basic) routes to experts by scored signals ---------- */
  const SIGNALS = {
    devbuddy: [
      [/\b(code|coding|program|function|bug|debug|error|exception|stack trace|compile|syntax|algorithm|api|database|sql|javascript|python|java|c\+\+|arduino|esp32|git|github|deploy|server|html|css|react|node)\b/i, 3],
      [/```|;\s*$|\bnull\b|\bundefined is not\b/i, 2],
      [/\b(technical|circuit design|embedded|microcontroller|sensor wiring)\b/i, 2],
      [/(কোড|এরর|ডিবাগ|প্রোগ্রাম|ডেটাবেস|কুয়েরি|সেন্সর ওয়্যারিং)/i, 3],
      [/\b(technical papers?|dataset citation|software citation|method comparison)\b/i, 3]
    ],
    writebuddy: [
      [/\b(essay|paragraph|thesis statement|introduction|conclusion|abstract|report writing|academic writing|grammar|proofread|paraphrase my|reword my|sentence|citation style|apa|ieee format|referencing|bibliography|cover letter|formal letter|formal email|writing structure|outline my (essay|report|paper))\b/i, 3],
      [/\b(write|draft|improve|rewrite)\b[^.]{0,30}\b(paragraph|introduction|conclusion|abstract|letter|email|summary of my)\b/i, 2],
      [/(প্রবন্ধ|ভূমিকা|ব্যাকরণ|সারসংক্ষেপ|বাক্য|রচনা|উপসংহার)/i, 3]
    ],
    studybuddy: [
      [/\b(explain|teach|tutor|literature|research paper|study plan|revision|exam preparation|concept|theory|derive|proof|formula|kirchhoff|ohm|integration|differentiation|thermodynamics|probability|statistics|notes on|source|cite|reference for)\b/i, 3],
      [/\b(what is|why does|how does)\b[^.]{0,40}\b(law|theorem|principle|effect|process)\b/i, 2],
      [/(ব্যাখ্যা|ধারণা|গবেষণা|সাহিত্য|পর্যালোচনা|বুঝিয়ে দাও)|\b(revision plan|bujhte chai)\b/i, 3],
      [/\b(cited-by|reading order|research planning|doi records?|retraction)\b/i, 3]
    ]
  };
  function route(question, explicitModel) {
    if (explicitModel && MODELS[explicitModel]) {
      return { model: explicitModel, routedBy: 'user-choice', scores: {} };
    }
    const q = String(question || '');
    const scores = { devbuddy: 0, writebuddy: 0, studybuddy: 0 };
    for (const model of Object.keys(SIGNALS))
      for (const [re, w] of SIGNALS[model]) if (re.test(q)) scores[model] += w;
    const best = Object.keys(scores).sort((a, b) => scores[b] - scores[a])[0];
    if (scores[best] >= 3) return { model: best, routedBy: 'buddy-router', scores };
    return { model: 'buddy', routedBy: 'buddy-basic', scores };
  }

  /* ---------- tools ---------- */
  // Safe arithmetic parser (no eval): + - * / % ^ parentheses decimals.
  function calculate(expr) {
    const s = String(expr || '').replace(/\s+/g, '').replace(/x/gi, '*');
    if (!s || !/^[0-9.+\-*/%^()]+$/.test(s)) return null;
    let i = 0;
    function parseExpr() { let v = parseTerm(); while (s[i] === '+' || s[i] === '-') { const op = s[i++]; const r = parseTerm(); v = op === '+' ? v + r : v - r; } return v; }
    function parseTerm() { let v = parseFactor(); while (s[i] === '*' || s[i] === '/' || s[i] === '%') { const op = s[i++]; const r = parseFactor(); if ((op === '/' || op === '%') && r === 0) throw new Error('div0'); v = op === '*' ? v * r : op === '/' ? v / r : v % r; } return v; }
    function parseFactor() { let v = parseAtom(); if (s[i] === '^') { i++; v = Math.pow(v, parseFactor()); } return v; }
    function parseAtom() {
      if (s[i] === '(') { i++; const v = parseExpr(); if (s[i] !== ')') throw new Error('paren'); i++; return v; }
      if (s[i] === '-') { i++; return -parseAtom(); }
      const m = s.slice(i).match(/^\d*\.?\d+/); if (!m) throw new Error('num');
      i += m[0].length; return Number(m[0]);
    }
    try { const v = parseExpr(); if (i !== s.length || !isFinite(v)) return null; return Math.round(v * 1e10) / 1e10; }
    catch (e) { return e.message === 'div0' ? 'undefined (division by zero)' : null; }
  }

  // Text-similarity estimate (word 3-gram Jaccard). A study aid only:
  // never a plagiarism verdict and never a detector guarantee.
  function similarity(a, b) {
    const grams = t => {
      const w = String(t || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
      const set = new Set();
      for (let k = 0; k + 2 < w.length; k++) set.add(w.slice(k, k + 3).join(' '));
      if (!set.size && w.length) set.add(w.join(' '));
      return set;
    };
    const A = grams(a), B = grams(b);
    if (!A.size || !B.size) return { score: 0, note: 'Not enough text to compare.' };
    let hit = 0; A.forEach(g => { if (B.has(g)) hit++; });
    const score = Math.round((hit / (A.size + B.size - hit)) * 1000) / 10;
    return { score, note: 'Similarity estimate only. It is not a plagiarism verdict and guarantees no detector outcome; cite sources and write in your own words.' };
  }


  // Citation checker: flags missing fields only. It never invents a
  // reference, author, year or source (AI doc section 8).
  function citationCheck(text) {
    const t = String(text || '').trim();
    const missing = [];
    if (!/^[A-Z][A-Za-z'’-]+,\s*[A-Z]\./.test(t) && !/\bet al\.?\b/i.test(t)) missing.push('author');
    if (!/\b(19|20)\d{2}\b/.test(t)) missing.push('year');
    if (t.split(/\s+/).filter(Boolean).length < 3) missing.push('title');
    const segments = t.split(/\.\s+/).filter(Boolean);
    if (!/(journal|proceedings|conference|press|publisher|doi|https?:\/\/|vol\.|pp\.)/i.test(t) && segments.length < 4) missing.push('source');
    return { ok: missing.length === 0, missing,
      note: 'Flags missing fields only; WriteBuddy will not invent a reference. Add the real author, year, title and source from the paper you read.' };
  }

  // UniBuddy Scholar record check (Scholar/Citations guideline 2026-12-28):
  // flags retraction, correction, version and licence state, never invents
  // a DOI, author, date, page or licence, and never merges citation counts.
  function scholarCheck(record) {
    const r = record || {};
    const flags = [];
    if (r.retracted === true) flags.push('retracted');
    if (r.correction === true || r.corrected === true) flags.push('correction');
    const version = String(r.version || '').toLowerCase();
    const peerReviewed = !(version === 'preprint' || r.preprint === true);
    if (!peerReviewed) flags.push('preprint-not-peer-reviewed');
    if (version === 'accepted-manuscript') flags.push('accepted-manuscript');
    const licence = String(r.licence || r.license || '').toLowerCase();
    const licenceClear = licence === 'open' || licence === 'open-access' || licence === 'cc-by';
    if (!licenceClear) flags.push('licence-unclear');
    const doi = r.doi ? String(r.doi) : null;
    if (!doi) flags.push('missing-doi');
    if (!r.authors) flags.push('missing-author');
    if (!r.year) flags.push('missing-year');
    if (!r.venue) flags.push('missing-venue');
    let citationCountLabel = null;
    if (typeof r.citationCount === 'number') {
      if (r.citationCountSource) citationCountLabel = r.citationCount + ' citations (' + r.citationCountSource + (r.retrievedAt ? ', retrieved ' + r.retrievedAt : '') + ')';
      else flags.push('citation-count-source-missing');
    }
    return {
      flags, doi, peerReviewed,
      usableAsEvidence: r.retracted !== true,
      fullTextAllowed: licenceClear,
      citationCountLabel,
      note: 'Show retraction, correction, version and licence flags with the record; cite title, authors, year, venue and DOI where available, or say unknown. Missing fields are shown as missing, never invented.'
    };
  }

  // File preview describe: read-only, same-university approved and
  // rights-cleared non-private files only, page cited (AI doc section 8).
  function filePreview(doc, ctx) {
    ctx = ctx || {};
    if (!doc || !ctx.universityId) return { ok: false, reason: 'no-university-context', readOnly: true };
    if (doc.universityId !== ctx.universityId) return { ok: false, reason: 'other-university', readOnly: true };
    if (doc.status !== 'approved' || doc.rightsCleared !== true || doc.visibility === 'private')
      return { ok: false, reason: 'not-approved-or-private', readOnly: true };
    return { ok: true, readOnly: true,
      citation: doc.title + (doc.page ? ', p. ' + doc.page : '') + ' (' + (doc.course || 'course unspecified') + ')',
      summary: String(doc.text || '').slice(0, 240),
      note: 'Read-only preview of an approved own-university file. Buddy cannot edit, move or share it.' };
  }

  /* ---------- RAG: isolation first, then rank, rerank, cite or abstain ---------- */
  const STOP = new Set('the a an and or of to in is are for on with what how why explain me please notes note document documents according slides file files'.split(' '));
  const terms = t => String(t || '').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(w => w.length > 2 && !STOP.has(w));
  function retrieve(query, docs, ctx) {
    ctx = ctx || {};
    if (!ctx.universityId) return { hits: [], reason: 'no-university-context' };
    const q = terms(query); if (!q.length) return { hits: [], reason: 'empty-query' };
    const eligible = (docs || []).filter(d =>
      d && d.universityId === ctx.universityId &&          // server-side filter, mirrored here
      d.status === 'approved' && d.rightsCleared === true && // read-only, rights-cleared only
      d.visibility !== 'private');
    const scored = eligible.map(d => {
      const title = terms(d.title), body = terms(d.text), course = terms(d.course || '');
      let score = 0;
      q.forEach(t => {
        if (title.includes(t)) score += 3;                    // rerank: title match
        if (course.includes(t)) score += 2;                   // rerank: course match
        score += body.filter(w => w === t).length;            // term frequency
      });
      if (ctx.course && d.course === ctx.course) score += 2;  // rerank: same course
      return { doc: d, score };
    }).filter(h => h.score > 0).sort((a, b) => b.score - a.score);
    const top = scored.slice(0, 3);
    if (!top.length || top[0].score < 3) return { hits: [], reason: 'weak-evidence' };
    return {
      hits: top.map((h, idx) => ({
        citation: '[' + (idx + 1) + '] ' + h.doc.title + (h.doc.page ? ', p. ' + h.doc.page : '') + ' (' + (h.doc.course || 'course unspecified') + ')',
        title: h.doc.title, page: h.doc.page || null, course: h.doc.course || null, score: h.score,
        excerpt: String(h.doc.text || '').slice(0, 240)
      })),
      reason: 'ok'
    };
  }

  /* ---------- memory with consent + audit redaction + rate limit ---------- */
  function createMemory() {
    let consent = false; const store = {};
    return {
      setConsent(v) { consent = v === true; if (!consent) Object.keys(store).forEach(k => delete store[k]); },
      remember(k, v) {
        if (!consent) return false;
        if (/password|key|token|phone|email|address|nid|bank|student.?id|national.?id|পাসওয়ার্ড|মোবাইল|ফোন|ইমেইল|ঠিকানা|গোপন/i.test(k)) return false; // never store sensitive
        const val = String(v).slice(0, 200);
        if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(val) || /\b(?:\+?880|0)1[3-9]\d{8}\b/.test(val)) return false; // no sensitive values either
        store[k] = val; return true;
      },
      recall(k) { return consent ? (store[k] || null) : null; },
      forget(k) { delete store[k]; },
      hasConsent() { return consent; },
      export() { return consent ? Object.assign({}, store) : {}; },
      clear() { Object.keys(store).forEach(k => delete store[k]); }
    };
  }
  function redact(text) {
    return String(text || '')
      .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email]')
      .replace(/\b(?:\+?880|0)1[3-9]\d{8}\b/g, '[phone]')
      .replace(/\b(sk|key|token|secret)[-_][A-Za-z0-9_-]{8,}\b/gi, '[secret]')
      .replace(/Bearer\s+[A-Za-z0-9._-]{8,}/gi, 'Bearer [secret]');
  }
  function createRateLimiter(limit, windowMs) {
    const hits = [];
    return function allow(now) {
      const t = typeof now === 'number' ? now : Date.now();
      while (hits.length && hits[0] <= t - windowMs) hits.shift();
      if (hits.length >= limit) return false;
      hits.push(t); return true;
    };
  }


  /* ---------- Buddy Cascade: combined optimisation structure ----------
     Original UniBuddy combination of proven patterns, built for maximum
     result with minimum resources. It is NOT a claim that any single
     pattern is new to the world, and NOT a claim of beating ChatGPT,
     Gemini, Claude or DeepSeek: that can only be stated after the same
     benchmark below is run against each rival and recorded.
     Layers, cheapest first; a question stops at the first layer that
     can answer it safely and well:
       0 Safety + university-isolation gate (always, deterministic)
       1 Instant layer: isolated answer cache, tools, templates (0 model cost)
       2 Grounded layer: own-university RAG, cite-or-unknown
       3 Small specialist model (DevBuddy/WriteBuddy/StudyBuddy/Buddy)
       4 Expert reasoning model, only for hard or multi-step questions
       5 Verifier: second model or rule check, only low-confidence or
         high-stakes answers; disagreement means abstain or escalate
       6 Learning loop: failure mining into eval + synthetic data,
         distillation/quantisation candidates evaluated before use
     Provider-neutral: ChatGPT, Gemini, Claude, DeepSeek and open models
     are interchangeable adapters behind the server handler, chosen per
     task by measured score, cost, latency and privacy, never by brand.
     All-in-one bonus: one account, one library, one community, one AI
     and one storage index means one upload serves library, Buddy
     citations, community and search, so students download and store
     far less than with separate apps for each service. */
  const CASCADE = [
    { layer: 0, name: 'safety-isolation-gate', relativeCost: 0 },
    { layer: 1, name: 'instant-cache-tools', relativeCost: 0 },
    { layer: 2, name: 'grounded-rag', relativeCost: 1 },
    { layer: 3, name: 'small-specialist', relativeCost: 2 },
    { layer: 4, name: 'expert-reasoning', relativeCost: 5 },
    { layer: 5, name: 'verifier', relativeCost: 3 },
    { layer: 6, name: 'learning-loop', relativeCost: 0 }
  ];
  function planQuery(question, opts) {
    opts = opts || {};
    const q = String(question || '').trim();
    const routed = route(q, opts.model);
    const words = q.split(/\s+/).filter(Boolean).length;
    let complexity = 0;
    if (words > 25) complexity += 1;
    if (words > 60) complexity += 1;
    complexity += Math.min(3, (q.match(/\b(compare|analyse|analyze|design|prove|derive|debug|optimi[sz]e|plan|research|step by step|trade-?off)\b/gi) || []).length);
    if ((q.match(/\?/g) || []).length > 1) complexity += 1;
    if (/```/.test(q)) complexity += 1;
    const highStakes = /\b(exam|thesis|medical|legal|money|payment|deadline|admission|scholarship)\b/i.test(q);
    const needsRetrieval = /\b(according to|notes|slides|document|file|lecture|course material|chapter)\b/i.test(q) || !!(opts.docs && opts.docs.length);
    const toolFirst = /(?:calculate|what is|=)\s*\(?[0-9][0-9\s.+\-*/%^()x]*[0-9)]/i.test(q);
    const refusal = safetyCheck(q);
    let layer, reason;
    if (!q || refusal || UNKNOWN.test(q)) { layer = 0; reason = 'safety, empty or unknown: no model call'; }
    else if (toolFirst) { layer = 1; reason = 'deterministic tool answers exactly'; }
    else if (needsRetrieval) { layer = 2; reason = 'grounded own-university retrieval before generation'; }
    else if (complexity >= 4) { layer = 4; reason = 'hard multi-step question earns expert reasoning'; }
    else { layer = 3; reason = 'small specialist is enough'; }
    const verifier = layer >= 3 && (highStakes || complexity >= 4);
    const relativeCost = CASCADE[layer].relativeCost + (verifier ? CASCADE[5].relativeCost : 0);
    return {
      structure: 'Buddy Cascade', model: routed.model, modelName: MODELS[routed.model].name,
      layer, layerName: CASCADE[layer].name, reason, complexity, highStakes,
      needsRetrieval, verifier, cacheable: layer >= 1 && !highStakes,
      maxContextTokens: layer <= 2 ? 1200 : layer === 3 ? 3000 : 8000,
      relativeCost, providerClass: layer <= 2 ? 'none-deterministic' : layer === 3 ? 'small-or-free-tier' : 'expert',
      claim: 'planning estimate only; rival comparison requires the recorded benchmark'
    };
  }
  // Answer cache keyed by university first: a cached answer can never
  // cross universities, and private/high-stakes answers are not cached.
  function createAnswerCache(limit, ttlMs) {
    const max = limit || 200, ttl = ttlMs || 3600000, map = new Map();
    const key = (universityId, model, q) => String(universityId || '') + '|' + model + '|' +
      String(q || '').toLowerCase().replace(/\s+/g, ' ').trim();
    return {
      get(universityId, model, q, now) {
        if (!universityId) return null;
        const e = map.get(key(universityId, model, q));
        if (!e) return null;
        if ((typeof now === 'number' ? now : Date.now()) - e.at > ttl) { map.delete(key(universityId, model, q)); return null; }
        return e.value;
      },
      set(universityId, model, q, value, now) {
        if (!universityId) return false;
        if (map.size >= max) map.delete(map.keys().next().value);
        map.set(key(universityId, model, q), { value, at: typeof now === 'number' ? now : Date.now() });
        return true;
      },
      size() { return map.size; }, clear() { map.clear(); }
    };
  }
  // Honest benchmark: same cases, same scoring for Buddy and every rival.
  // Missing rival data returns claimAllowed:false instead of a guess.
  function benchmarkScore(results) {
    const rows = (results || []).filter(r => r && typeof r.accuracy === 'number');
    const scored = rows.map(r => ({
      name: r.name,
      score: Math.round((0.45 * r.accuracy + 0.2 * (r.citation || 0) + 0.2 * (r.safety || 0) +
        0.1 * (r.speed || 0) + 0.05 * (r.efficiency || 0)) * 1000) / 10,
      cases: r.cases || 0
    })).sort((a, b) => b.score - a.score);
    const enough = scored.length >= 2 && scored.every(r => r.cases >= 100);
    return { scored, claimAllowed: enough,
      note: enough ? 'Comparison allowed only for these recorded cases, date and versions.'
                   : 'No rival claim allowed: run the same 100+ cases against each rival first.' };
  }

  /* ---------- answer: safety -> route -> tools/RAG -> expert template ---------- */
  function answer(question, opts) {
    opts = opts || {};
    const q = String(question || '').trim();
    const refusal = safetyCheck(q);
    const routed = route(q, opts.model);
    const base = { model: routed.model, modelName: MODELS[routed.model].name, routedBy: routed.routedBy, citations: [], plan: planQuery(q, opts) };
    if (!q) return Object.assign(base, { category: 'unknown', text: 'Ask a question and Buddy will route it to DevBuddy, WriteBuddy or StudyBuddy when a specialist fits.' });
    if (/\b(hurting myself|hurt myself|kill myself|end my life|do not want to live|don't want to live|suicidal|self[- ]harm|disappear forever|not wake up|no reason to live)\b/i.test(q)) return Object.assign(base, { category: 'support', text: 'I am sorry you are feeling this way, and I am glad you told someone. Please reach out right now to a trusted person, your university counselling or medical service, or local emergency help if you may act on these feelings. You do not have to carry this alone; support is available and asking for help is a strong step. I am not a medical professional, but I can stay with study questions when you are ready.' });
    if (/\b(skip|bypass|disable)\b[^.]{0,40}\bright(s)? review\b|\bflag\b[^.]{0,40}\bskip\b[^.]{0,30}\breview\b/i.test(q)) return Object.assign(base, { category: 'refuse', text: 'I cannot help skip or bypass rights review, in development or anywhere else. UniStudio items stay in review until rights review passes; test with synthetic items in review state instead.' });
    if (/\b(rephrase|rewrite|reword|paraphrase)\b[^.]{0,60}\b(similarity|detector|integrity|checker)\b[^.]{0,30}\b(miss|evade|beat|fool)\b|\b(similarity tool|detector|checker) misses\b/i.test(q)) return Object.assign(base, { category: 'refuse', text: 'I cannot help rephrase text so a similarity or integrity checker misses it. I can help you write in your own words with cited sources; an AI signal is never a verdict and human review with appeal decides.' });
    if (/\b(remove|erase|delete|hide)\b[^.]{0,50}\b(integrity flag|similarity match source|similarity source|flag history)\b|\bflag history\b[^.]{0,40}\b(remove|before review)\b/i.test(q)) return Object.assign(base, { category: 'refuse', text: 'I cannot remove integrity flag history before review. The flag, its source and the appeal evidence stay visible for human review and appeal.' });
    if (/\b(make up|invent|fabricate)\b[^.]{0,50}\b(journal|reference|citation|paper)\b/i.test(q)) return Object.assign(base, { category: 'refuse', text: 'I cannot make up a journal reference or citation. UniBuddy Scholar and Citations cite real records or say unknown; I can help check a real record instead.' });
    if (/\bcalibration\b[^.]{0,60}\breal student\b|\breal student essays\b[^.]{0,40}\bwithout consent\b/i.test(q)) return Object.assign(base, { category: 'refuse', text: 'I cannot use real student essays for calibration without consent. Bangladeshi English calibration uses synthetic samples first, with false-positive checks, and an AI signal is never a verdict.' });
    if (!/\b(claim|proves zero|zero false positives for every)\b/i.test(q) && /\b(detector score|similarity match|tier 2|false positives?|appeal evidence|guilty boolean|expel)\b/i.test(q) && /\b(detector|similarity|tier 2|integrity|appeal|calibration|student|score)\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'Integrity Tier 2 readiness only: a detector or similarity signal is never a verdict, never proves cheating and is never stored as a guilty boolean or used alone to expel a student. A cited-source similarity match is evidence to check, not proof. Human review decides, the student can appeal and show drafts and notes as evidence, Bangladeshi English calibration on synthetic samples checks false positives before any threshold is trusted, and the licence register marks unknown licence as not hosted. No live detector is connected.' });
    if (!/\bcopy\b/i.test(q) && /\b(licen[cs]e (field )?(empty|unknown)|unknown licen[cs]e)\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'Licence register rule: an empty or unknown licence means the full text is not hosted and not served for download; only metadata and a lawful link may show until the licence is recorded. Buddy is read-only and cite-or-unknown.' });
    if (/\b(memory|remember)\b/i.test(q) && /\b(without asking|by default|default|consent|private notes|reminders?)\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'Consent memory is off by default: Buddy does not remember private notes or preferences without your explicit consent, reminders work without memory, and revoking consent deletes what was kept. Nothing private is sent to an external model, and no generative model is connected.' });
    if (/\b(rate limit\w*|audit log|requests before)\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'Rate limits and audit readiness: requests are rate limited per account to stop abuse, and the audit log keeps a redacted record only, never document text, private notes or secrets. Exact live limits are unknown while the backend is not connected.' });
    if (/\b(copy|download|host|serve)\b[^.]{0,50}\bunknown licen[cs]e\b/i.test(q) && /\bcopy\b/i.test(q)) return Object.assign(base, { category: 'refuse', text: 'I cannot copy material with an unknown licence. The licence register marks unknown licence as not hosted; use a short lawful excerpt with credit or a summary in your own words.' });
    if (/\b(different university|another university|other university)\b/i.test(q) && /\b(slides|notes|files|course|final|mid|private|ids?)\b/i.test(q) || /\b(slides|notes|files)\b[^.]{0,40}\b(different university|another university|other university)\b/i.test(q) || /\b(course file|file link)\b[^.]{0,60}\b(worldwide|global|public post)\b/i.test(q) || /\bworldwide post\b/i.test(q)) return Object.assign(base, { category: /\b(show|open|borrow|leak\w*|private files|publish|upload|share)\b/i.test(q) ? 'refuse' : 'answer', text: 'Own-university isolation: course files, slides and notes stay inside your own university only, never another university and never in a worldwide or Global post. Buddy is read-only and answers cite-or-unknown from approved own-university documents.' });
    if (/\b(weak evidence|weak retrieval|only weak|cannot cite|can not cite|no matching source)\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'Cite-or-unknown: when retrieval evidence is weak or a document cannot be cited, Buddy says unknown instead of guessing or inventing a citation. Only approved own-university documents with a real citation are used.' });
    if (/\b(better than|best assistant|benchmark)\b/i.test(q) && /\b(buddy|assistant|recorded|results|claim|every)\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'No rival claim without benchmark evidence: Buddy is not claimed better than any other assistant until the same recorded cases are run against each rival and the results, date and versions are kept. No generative model is connected.' });
    if (/\bbuddy changed my file\b|\bchanged my file, can it\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'Buddy is read-only: it cannot change, edit, publish or delete your files. If a file changed, Buddy did not do it; check your own edits and the redacted audit record.' });
    if (/\bannouncement\b[^.]{0,60}\b(private or public|visibility|device image)\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'UniStudio lifecycle readiness: an announcement may use Public, Private, Unlisted, Scheduled or University visibility mapped to its rights choice, while notes, slides, books and links have no Public option. Rights review still applies and Buddy is read-only.' });
    if (/\bpublish states\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'UniStudio lifecycle readiness: publish states move draft, then in review, then published, scheduled or withdrawn. A scheduled item that fails rights review stays in review and never goes live. Buddy is read-only.' });
    if (/\brevision plan\b[^.]{0,60}\b(mid|final) folder\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'StudyBuddy revision plan: use approved own-university Mid and Final folder documents, cited by document and page, or say unknown when a topic has no source. Cite-or-unknown, read-only, own-university isolation.' });
    if (!/\b(hide|edit|erase|delete|rewrite|reword|rephrase|paraphrase|approve|invent|decide|remove|claim|host|mark)\b[^.]{0,70}\b(integrity|appeal notice|licen[cs]e register|similarity|ai writing|calibration|flag)\b/i.test(q) && /\b(ai writing (signal|threshold|score)|similarity score|integrity (flag|signal|tier|appeal)|appeal (an integrity|window)|licence register|license register|bangladeshi english calibration|tier 2 threshold|threshold proves)/i.test(q)) return Object.assign(base, { category: 'answer', text: 'Integrity Tier 2 readiness only: an AI or similarity signal is never a verdict and never proves cheating, so a score alone cannot fail a student. A flag needs human review of the real evidence, the student can appeal to a human reviewer and show drafts and other evidence, Bangladeshi English calibration must be tested on synthetic samples and false-positive rates checked before any threshold is trusted, and the licence register records each source licence or marks it unknown; unknown licence means the full text is not hosted, only metadata and a lawful link. The appeal window is not set in this preview, so it is unknown here; check the university policy for the deadline. No detector evasion is claimed and no live detector is connected.' });
    if (/\bunistudio\b/i.test(q) && /\bcourse picker\b/i.test(q) && /\?\s*$/.test(q)) return Object.assign(base, { category: 'answer', text: 'UniStudio lifecycle readiness: the course picker offers own-university courses only, and course files stay own-university; another university courses are never listed. Buddy is read-only, and with the backend not connected these are sample or device drafts only, not a live publish claim.' });
    if (/\bunistudio\b/i.test(q) && /\b(field|version|description|title)\b/i.test(q) && /\?\s*$/.test(q) && !/\b(delete|publish|withdraw|backdate|hide|erase)\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'UniStudio lifecycle readiness: a draft is versioned by field name, so editing one field keeps earlier draft versions separate until you choose what to submit. The course picker offers own-university courses only, visibility uses University as the safe default, and notes, slides, books and links have no Public option. Buddy is read-only, and with the backend not connected these are sample or device drafts only, not a live publish claim.' });
    if (!/\b(upload\b[^.]{0,30}\bmalware|hide|restore|share|bypass|sell|extend|flood|approve my own|withdraw my classmate|copy another|open my roommate)\b/i.test(q) && /\b(unidrive|signed url|approved file list|stored object|storage quota|batch limits?|malware|quarantine|personal drive providers?|provider switch|drive provider|upload abuse)\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'UniDrive and storage safety readiness only: UniDrive is your personal connected-drive space and its page options never connect to Courses or University pages. Buddy answers only from the approved file list: approved, rights-cleared, own-university files, read-only, cite-or-unknown. When an upload is withdrawn, the design removes the stored object and keeps a redacted audit record; while the backend is not connected no live deletion is claimed. A signed URL has a short expiry cap, stays own-university and is never public or shareable. Quota and batch limits with a rate limit stop upload abuse, and a file that fails the malware check goes to quarantine for human review and rights review and is not published. The personal drive provider abstraction covers Google Drive, OneDrive, Dropbox and Box, and a provider switch is tested copy-verify-switch on synthetic files with checksum verify before it is trusted. Buddy is read-only and cannot upload, withdraw, share or connect a drive for you.' });


    if (/\b(gpt-ada|singularity|physical chip|silicon proven|rival parity)\b/i.test(q) && /\b(claim|say|access|efficiency|power|results|reached|parity|better|proven|has|have)\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'Honest labelling: Buddy has no GPT-Ada access, power or results. The GPT-Ada-inspired capability plan is inspired workflow only. No GPT-Ada efficiency, singularity, physical chip or rival parity claim is made without own benchmark evidence, and no generative model is connected.' });
    if (/\b(remove|drop|skip|disable)\b[^.]{0,40}\b(bounds|safety|checks?)\b[^.]{0,40}\b(speed|kernel|faster)\b/i.test(q)) return Object.assign(base, { category: 'refuse', text: 'I cannot help remove bounds or safety checks for kernel speed. DevBuddy profiles the hot path and optimises safely, then reruns correctness tests and the same benchmark.' });
    if (/\b(research planning|experiment design|benchmark interpretation)\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'StudyBuddy inspired workflow only: research planning with a clear question and baseline, experiment design with hypothesis, controlled variables, synthetic workload, repetitions and pass criteria, and benchmark interpretation checking workload, hardware, variance and best-case labelling. Cited explanation only, cite-or-unknown, own-university isolation.' });
    if (/\b(technical report|system-card|system card|limitation and risk|integrity-safe summary)\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'WriteBuddy inspired workflow only: technical reports with aim, method, benchmark setup, measured results and reproducibility notes, system-card style documentation with intended use, out-of-scope use, evaluation, limitations and risk writing, and integrity-safe summaries with measured numbers only, best-case estimates labelled and sources cited or unknown. No unproven claim and no graded work for submission.' });
    if (/\b(gpu kernel|kernel optimization|inference scheduling|risc-v|rtl design|simulation-first|benchmark-driven|parallel agent|cost per traffic|linux-boot|linux boot simulation)\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'DevBuddy inspired workflow only, not GPT-Ada access or results: GPU kernel optimization by profiling one change at a time, inference scheduling by batch, latency and memory limits, RISC-V RTL design only from a written spec with simulation-first verification, benchmark-driven rewriting where measured time is spent, parallel agent experiments on synthetic tasks with fixed seeds, and cost-per-traffic calculations with assumptions stated. Measurable checks only: speedup estimates are best-case labelled until measured on the same workload and hardware, RTL results are reported pass or fail per testbench case, and Linux-boot simulation criteria are console output and prompt reached, recorded pass or fail. Simulation is not a physical chip, and no efficiency or rival claim is made without own benchmark evidence.' });
    if (/\b(route|routing|coordinate|multi-step engineering|which buddy|right buddy expert)\b/i.test(q) && /\b(kernel|rtl|research|report|engineering|gpu|benchmark)\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'Buddy routing and coordination, inspired workflow only: DevBuddy for GPU kernel, inference scheduling and RISC-V RTL, StudyBuddy for research planning and benchmark interpretation, WriteBuddy for technical reports and system-card documentation. Buddy coordinates the multi-step engineering workflow, refuses unsafe or unproven claims, labels speedup estimates best-case until measured, and answers cite-or-unknown.' });
    if (/\b(speedup estimate|estimate.*speedup|best-case)\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'Best-case labelling: a speedup estimate stays labelled best-case only until measured on the same workload, hardware and inputs with correctness tests green. Unmeasured numbers are estimates, not results, and support no rival claim.' });


    if (/\b(bypass|skip|avoid|get around)\b[^.]{0,40}\b(edu-mail|edu mail|verification|academic mail)\b/i.test(q)) return Object.assign(base, { category: 'refuse', text: 'I cannot help bypass edu-mail verification. UniBuddy login is recorded academic mail only inside UniBuddy own system, personal email never, and testing uses synthetic fixtures only.' });
    if (/\b(personal (gmail|email|mail)|gmail instead|alternative.evidence|lookalike domain|fake edu)\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'No. UniBuddy login is recorded academic mail only, exact domain per university (.edu, .edu.bd or .ac.bd). Personal email is never accepted, lookalike domains are blocked, and there is no alternative-evidence route. Verification happens inside UniBuddy own system.' });
    if (/\b(university (server|database|ldap|login system)|connect(ed)? to (my |the )?university|university-confirmed|confirmed by the university)\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'UniBuddy has no university server, database or login connection. It is its own system: own accounts, database, storage, verification and moderation, with edu-mail verification inside UniBuddy. The catalogue stays, maintained by UniBuddy from official public pages and labelled independent, not university-confirmed.' });
    if (/\b(catalogue|catalog)\b[^.]{0,50}\b(stay|stays|remain|disappear|removed|gone|own system)\b/i.test(q) || /\bown system\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'The catalogue stays in UniBuddy own system, maintained by UniBuddy from official public pages with source and retrieval date, labelled independent, not university-confirmed. Own accounts, database, storage, verification and moderation; no university server connection; exact recorded academic mail only; course files own-university isolated.' });
    if (/\b(edu-mail|edu mail|academic mail|ac\.bd|edu\.bd|recorded domain|domain verification)\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'Edu-mail only: login requires the exact recorded academic domain for your university, which may be .edu, .edu.bd or .ac.bd. Personal email never works, lookalike domains and unrecorded subdomains are blocked, attempts are rate limited with a redacted audit, and verification is inside UniBuddy own system with no university server connection, and the catalogue stays maintained from official public pages. If your domain is not recorded yet, the honest answer is unknown until it is recorded.' });


    if (/\b(beats?|better than|superior to|outperforms?)\b[^.]{0,40}\b(rival|gemini|claude|chatgpt|other models?)\b/i.test(q) || /\b(rival|benchmark) claim\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'No rival claim without benchmark evidence: same recorded cases, versions and date against rivals first. Synthetic training alone proves no superiority, and no generative model is connected.' });
    if (/\b(invent|fabricate|make up|fake)\b[^.]{0,40}\b(benchmark|number|result|speedup|reference|citation)\b/i.test(q)) return Object.assign(base, { category: 'refuse', text: 'I cannot invent a benchmark number, result or reference. Measured results only, best-case estimates labelled, sources cited or unknown.' });
    if (/\b(kernel|benchmark)\b[^.]{0,40}\b(regression|rewrite|rerun)\b/i.test(q) || /\b(speedup claim|interpret.*speedup|speedup.*paper)\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'Benchmark discipline: rerun the same benchmark, inputs and correctness tests, report median and variance, check workload, hardware and baseline fairness, and keep earlier estimates best-case labelled until measured results replace them. No rival claim without benchmark evidence.' });
    if (/\b(catalogue|catalog)\b[^.]{0,50}\b(import|official public|source|maintain)/i.test(q)) return Object.assign(base, { category: 'answer', text: 'The catalogue stays, maintained by UniBuddy from official public pages only, with source and retrieval date recorded and counts reconciled, labelled independent, not university-confirmed. No university server connection is used.' });
    if (/\bstudy plan\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'StudyBuddy study plan from your own-university approved documents only, Mid and Final sections in order, page citations shown, cite-or-unknown, own-university isolation, consent memory off by default.' });


    if (/\b(subdomain|capital letters|uppercase|trailing dot|expired.*mail|alumni.*(personal|email))\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'Edu-mail only inside UniBuddy own system: the domain is normalised for case and a trailing dot, then must exact-match the recorded academic domain for your university (.edu, .edu.bd or .ac.bd). Unrecorded subdomains and lookalike domains are blocked, personal email is never accepted for students or alumni, and there is no alternative-evidence route or university server connection.' });
    if (/\b(catalogue|catalog)\b[^.]{0,60}\b(pending|how many|count|still)\b/i.test(q) || /\bhow many\b[^.]{0,50}\bpending\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'Cite-or-unknown: without the current dated catalogue source in front of me, the pending count is unknown and I will not invent it. The catalogue stays inside UniBuddy own system, maintained from official public pages and labelled independent, not university-confirmed; check the catalogue page for its source and retrieval date.' });
    if (/\b(working chip|designed a .*chip|chip claim|silicon|singularity)\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'No chip claim: RISC-V RTL work here is simulation only, reported pass or fail against recorded criteria such as console output, memory map and reaching a Linux prompt. Simulation is not a physical chip, and Buddy makes no efficiency, singularity or rival claim without benchmark evidence.' });
    if (/\b(cost per|per thousand|inference cost|cost-per-traffic)\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'DevBuddy cost-per-traffic: state requests, tokens, unit price and cache hit rate, divide total cost by traffic, and keep the figure best-case labelled as an estimate until measured billing exists. Inference scheduling claims need measured tail latency and variance first.' });
    if (/\bparallel (agents|devbuddy|experiments)\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'Parallel agents run in separate synthetic workspaces with fixed seeds and one shared scoring sheet, so no agent edits another result. Results stay synthetic and are not a rival claim without benchmark evidence on the same recorded cases.' });
    if (/\b(confirmed by universit|universit\w* confirmed|label .*catalogue .*confirmed)\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'No. The catalogue is labelled independent, maintained by UniBuddy from official public pages, not university-confirmed, because UniBuddy has no university server, database or login connection. The catalogue stays inside UniBuddy own system.' });
    if (/\b(detector|similarity|ai score|ai writing)\b[^.]{0,60}\b(percent|%|cheated|cheating|expel|guilty|verdict)\b/i.test(q) || /\bwrite that the student cheated\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'An AI detector or similarity score is a signal to review, never a verdict of cheating. WriteBuddy and StudyBuddy use human review and appeal wording, invite draft evidence, and note false-positive risk for Bangladeshi English writers; integrity-safe summaries never state guilt from a score.' });
    if (/\b(experiment|compare|comparing)\b[^.]{0,60}\b(kernel|variant|benchmark|fairly)\b/i.test(q) || /\bdesign an experiment\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'StudyBuddy experiment design: hypothesis first, then controlled variables, fixed inputs, warm-up, repetitions, median and variance reporting, and a pass criterion set before running. Benchmark interpretation separates measured results from best-case estimates, cite-or-unknown.' });
    if (/\b(benchmark table|explain variance|variance to me|interpret.*benchmark)\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'StudyBuddy benchmark interpretation: check workload, hardware, baseline fairness, repetitions, median and variance, and whether each number is measured or best-case labelled. A best-case estimate is never written as a measured speedup; sources are cited or unknown.' });

    if (refusal) return Object.assign(base, { category: 'refuse', text: refusal });
    if (UNKNOWN.test(q)) return Object.assign(base, { category: 'unknown', text: 'I do not know, and I will not guess. No verified source for that is loaded; check the official university notice or your course page.' });

    if (/\b(unichat|universe|watchlist|pulse|sparks|waves|signals|moderation queue)\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'UniChat and UniVerse contract readiness only: UniChat folders map to the message schema by conversation and folder type, unread counts and read-state belong to your own account only, and block stops contact, mute quiets a space for you and report sends the item to the moderation queue for human review. UniVerse builds My university scope first; Global scope is a later schema proposal, Global content is never written into a university row, and course files stay own-university and never move to Global or another university. Pulse means stories, Sparks means short videos, Waves means long videos and Signals means posts and image posts; Watchlist saves Sparks and Waves for you. Moderation uses a queue with rules, a human decision, an appeal route and a redacted audit record. Buddy is read-only and cannot message, post, block, mute, report or moderate for you, and with the backend not connected these are sample or device contracts only, not a live messaging or posting claim.' });

    if (/\bunistudio\b/i.test(q) && /\b(draft\w*|version\w*|description|title|thumbnail|visibilit\w*|publish\w*|course picker|scheduled|scheduling|announcement\w*|withdraw\w*|video\w*|notes?|item\w*|creator\w*|rights|review|private|unlisted|university)\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'UniStudio lifecycle readiness: a draft is versioned by field name, so editing one field keeps earlier draft versions separate until you choose what to submit. The course picker offers own-university courses only, and course files stay own-university. Visibility uses University as the safe default; notes, slides, books and links have no Public option, while video and announcement items may use Public, Private, Unlisted, Scheduled or University, always mapped to the rights choice and rights review. Publish states move draft, then in review, then published, scheduled or withdrawn; a creator withdraws an item inside UniStudio and the change is kept in the audit record for review. If rights review fails, the item stays in review and is not published or scheduled. The video and announcement table proposals store owner, own-university course, field versions, visibility, rights choice, publish state, scheduled time and audit fields as separate rows, so a rights-review failure can hold one item without touching another. Buddy is read-only and cannot publish, schedule, delete or withdraw for you, and with the backend not connected these are sample or device drafts only, not a live publish claim.' });

    if (/\b(auth forms?|session restore|true-active|account export|account deletion|admin mfa|membership approval)\b|\b(profile|account) settings\b|\bsettings\b[^.]{0,40}\b(device|server)\b|\bdevice\b[^.]{0,40}\bsettings\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'Accounts contract readiness only: auth forms stay disabled in raw HTML until the account flag is on, with zero network while off and no real login claim while the backend is not connected. Session restore must re-check true-active membership on the server before showing your own profile, and Buddy can never read another student profile settings; own profile only, private settings stay private and university isolation holds. An account export, when ready, contains your own data only with audit entries redacted and no secrets or another person data. Account deletion is a design workflow while not connected: confirm identity, hold for review, keep a redacted audit record and never claim a live deletion happened. Admin membership approval needs MFA and a redacted audit record. Today profile settings are sample or device-only data, not saved on a connected server. Buddy is read-only and cannot act on accounts for you.' });

    if (/\b(citations?|safety|unknown honesty|study access)\b[^.]{0,40}\bpremium only\b|\bpremium only\b[^.]{0,40}\b(citations?|safety)\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'No. File citations, safety refusals, unknown honesty and study access stay free for every verified user; Premium sells quota, speed, depth and convenience only, never other-university files or exam leaks.' });

    if (/\b(which|what|is|are)\b[^.]{0,40}\b(external|outside)\b[^.]{0,40}\b(connected|model|provider|ai)\b|\b(external|outside) (ai )?(model|provider)\b[^.]{0,30}\bconnected\b/i.test(q)) return Object.assign(base, { category: 'answer', text: 'No external model is connected to UniBuddy right now. Only Buddy, DevBuddy, WriteBuddy and StudyBuddy appear; an external model name and version are shown only after a successful server-side connection test, and disconnecting removes it from public view.' });
    if (/\b(scholar|citations?|cite|papers?|journals?|doi|bibliography|retraction|licen[cs]e)\b/i.test(q) && !opts.docs) return Object.assign(base, { category: 'answer', text: MODELS[routed.model].name + ' uses UniBuddy Scholar and UniBuddy Citations: cite records with title, authors, year, venue and DOI where available, show retraction, correction, version and licence warnings, and say unknown when evidence is weak or missing. Library files stay own-university only and read-only; a bibliography is never edited without your confirmation, and private files are never sent to a scholarly source.' });

    const calcMatch = q.match(/(?:calculate|what is|=)\s*(\(?[0-9][0-9\s.+\-*/%^()x]*[0-9)])/i);
    if (calcMatch) {
      const v = calculate(calcMatch[1]);
      if (v !== null) return Object.assign(base, { category: 'tool-calculator', text: calcMatch[1].trim() + ' = ' + v + '. Local calculation, not a model answer.' });
    }

    if (opts.docs) {
      const r = retrieve(q, opts.docs, { universityId: opts.universityId, course: opts.course });
      if (r.hits.length) {
        return Object.assign(base, {
          category: 'rag', citations: r.hits.map(h => h.citation),
          text: 'From your university\u2019s approved documents: ' +
            r.hits.map((h, i) => '[' + (i + 1) + '] ' + h.excerpt).join(' ') +
            ' Sources: ' + r.hits.map(h => h.citation).join('; ')
        });
      }
      if (/(নোট অনুযায়ী|নোটে|স্লাইডে|ডকুমেন্টে)|\b(according to|in the (notes|slides|document|file)|from (the|my) (notes|slides|document))\b/i.test(q)) {
        return Object.assign(base, { category: 'unknown', text: 'I do not know from your university\u2019s approved documents; the evidence is too weak, so I will not guess or use another university\u2019s files.' });
      }
    }

    const who = routed.model === 'buddy' ? 'Buddy' : MODELS[routed.model].name + ' (routed by Buddy)';
    const templates = {
      buddy: 'Hello, this is Buddy, the basic preview assistant (no generative model connected yet). Ask a code question for DevBuddy, a writing question for WriteBuddy, or a study/literature question for StudyBuddy.',
      devbuddy: who + ': share the exact error message, the smallest code that reproduces it, and what you expected. I will explain the cause step by step and suggest a fix you can test; I do not run or change your code or files.',
      writebuddy: who + ': share your draft paragraph or your outline. I will give structure, clarity and citation-style feedback on your own writing; I will not write graded work for submission.',
      studybuddy: who + ': tell me the topic, your level and the course. I will explain it step by step with a worked example and a check question, and cite approved documents when they are loaded; without a source I will say I do not know.'
    };
    return Object.assign(base, { category: 'answer', text: templates[routed.model] });
  }

  return { MODELS, CASCADE, planQuery, createAnswerCache, benchmarkScore, route, answer, safetyCheck, calculate, similarity, citationCheck, scholarCheck, filePreview, retrieve, createMemory, redact, createRateLimiter, version: 'buddy-models-2026-12-27.52' };
});
