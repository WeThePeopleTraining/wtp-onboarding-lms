/* Starter content and sample people. Every course here is a placeholder until
   the team's onboarding documents are loaded. */
function buildSeed(today) {
  const day = (n) => { const [y, m, d] = today.split('-').map(Number); const t = new Date(y, m - 1, d + n); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };
  const ts = (n, hh = 15) => day(n) + 'T' + String(hh).padStart(2, '0') + ':00:00';
  const C = (id, title, desc, mins, modules, extra = {}) => ({ id, title, desc, mins, status: 'published', version: 1, order: 'lessons', review: true, sidebar: true, minSecs: 0, autoAssign: ['c1', 'c4', 'c7'].includes(id), autoDueDays: 14, doneMsg: '', sample: true, by: 'u-admin', updated: ts(-40), versions: [{ v: 1, at: ts(-40), by: 'u-admin', note: 'Starter course published' }], modules, ...extra });
  const M = (id, title, lessons) => ({ id, title, required: true, lessons });
  const L = (id, title, type, body, url = '') => ({ id, title, type, body, url, required: true });
  const Q = (id, title, qs, pass = 80) => ({ id, title, type: 'quiz', body: 'Answer each question, then submit. You need ' + pass + '% to pass.', url: '', required: true, quiz: { pass, max: 0, draw: 0, time: 0, shuffleQ: false, shuffleA: true, feedback: 'full', qs } });
  const SL = (id, title, body) => ({ id, title, type: 'document', gen: 'slides', body, url: '', required: true });
  const q = (id, type, prompt, options, correct, explain) => ({ id, type, prompt, options, correct, explain });
  const A = (id, title, body) => ({ id, title, type: 'ack', body, url: '', required: true });

  const courses = [
    C('c1', 'Welcome to We The People', 'Our mission, history, values and how the team is organized.', 25, [
      M('c1m1', 'Who we are', [
        SL('c1l0', 'Welcome slides', 'Welcome to We The People\n- Who we serve: transitioning service members, veterans and their families\n- What we do: DoW SkillBridge placements and veterans support services\n- How this course works: slides, short readings and a quiz\n---\nOur mission\n- Help service members move into civilian work with a plan, a network and a job they want\n- Connect veterans and families with trusted support\n- Every person on the team is part of that handoff\n---\nHow onboarding works\n- Work through each lesson in order\n- Page through every slide; the next lesson unlocks when you finish\n- Pass the quiz with 80% or better to earn your certificate\n---\nYour first week\n- Meet your team lead\n- Finish your assigned courses by the due date\n- Ask questions early. Nobody transitions alone'),
        L('c1l1', 'Our mission', 'content', 'We The People helps service members, veterans and their families move into civilian life with a plan, a network and a job they want.\n\nWe do that two ways:\n- We run DoW SkillBridge placements, matching transitioning service members with partner employers for real on-the-job training.\n- We connect veterans and families with support services and trusted partner organizations.\n\nEvery person on the team, staff or volunteer, is part of that handoff from service to what comes next.'),
        L('c1l2', 'Our history and values', 'content', 'We started as a small group of veterans helping friends find work after their enlistments ended. Today we work with installations, employers and community partners.\n\nOur values:\n- Mission first, people always.\n- Say what we will do, then do it.\n- Protect the trust people give us, especially their personal information.\n- Ask for help early. Nobody transitions alone, and nobody works alone here either.'),
        L('c1l3', 'How the team is organized', 'content', 'The team has three groups:\n- Program staff run SkillBridge placements and employer partnerships.\n- Support staff and volunteers handle veteran services and referrals.\n- Operations covers finance, systems and compliance.\n\nYour team lead is your first stop for questions. Your onboarding admin tracks your progress in this system.')
      ]),
      M('c1m2', 'Check your understanding', [
        Q('c1q1', 'Welcome quiz', [
          q('q1', 'single', 'Which two kinds of work does We The People do?', ['Recruiting and enlistment', 'SkillBridge placements and veterans support services', 'VA disability claims and legal aid', 'Housing and construction'], [1], 'We run SkillBridge placements and connect veterans with support services.'),
          q('q2', 'tf', 'If you are unsure about something, the guidance is to wait until you have figured it out alone.', ['True', 'False'], [1], 'Our values say ask for help early.'),
          q('q3', 'single', 'Who is your first stop for questions?', ['The CEO', 'A partner employer', 'Your team lead', 'Nobody, look it up yourself'], [2], 'Your team lead is your first stop.')
        ])
      ])
    ]),
    C('c2', 'SkillBridge Program Overview', 'What DoW SkillBridge is, who is eligible, the service member journey and our role with partner employers and installations.', 40, [
      M('c2m1', 'What SkillBridge is', [
        L('c2l1', 'SkillBridge in plain language', 'content', 'DoW SkillBridge is a Department of War (DoW) program. It lets service members spend up to the last 180 days of their service training with a civilian employer, through an internship, apprenticeship or job training.\n\nDuring that time they are still on active duty. They keep their military pay and benefits, and the employer provides the training and experience at no cost for wages.'),
        L('c2l2', 'Official DoW SkillBridge site', 'link', 'The official program site lists approved organizations and the rules for service members, units and partners. Read the "Service members" and "Industry partners" sections.', 'https://skillbridge.osd.mil'),
        L('c2l3', 'Eligibility and approval', 'content', 'In general, a service member must:\n- Be within their last 180 days of service.\n- Get written approval from their unit commander before starting.\n- Meet any extra rules their branch sets.\n\nWe never promise a service member a placement before their command approves it. Approval is their command\'s decision, not ours.')
      ]),
      M('c2m2', 'Our role', [
        L('c2l4', 'The service member journey', 'content', 'A typical journey with us:\n- Intake call: goals, timeline, location and career interests.\n- Matching: we suggest partner employers that fit.\n- Paperwork: the service member gets command approval; we coordinate the training plan with the employer.\n- Placement: weekly check-ins during the program.\n- Transition: help with the job offer, or the next step if there is no offer.'),
        L('c2l5', 'Working with partner employers and installations', 'content', 'Partner employers agree to a training plan and to treat SkillBridge participants as trainees, not free labor. Installation transition offices are our main referral source. Keep every contact professional and documented in our case tracking system.'),
        Q('c2q1', 'SkillBridge quiz', [
          q('q1', 'single', 'How long before separation can a service member start SkillBridge?', ['Up to 30 days', 'Up to 90 days', 'Up to 180 days', 'Any time in their career'], [2], 'SkillBridge covers up to the last 180 days of service.'),
          q('q2', 'tf', 'During SkillBridge the service member keeps military pay and benefits.', ['True', 'False'], [0], 'They are still on active duty and keep pay and benefits.'),
          q('q3', 'single', 'Who approves a service member\'s participation?', ['We The People', 'The partner employer', 'Their unit commander', 'The VA'], [2], 'Command approval is required before starting.'),
          q('q4', 'multi', 'Which are steps in our service member journey? Select all that apply.', ['Intake call', 'Matching with partner employers', 'Approving leave on behalf of the unit', 'Weekly check-ins during placement'], [0, 1, 3], 'We never approve anything on behalf of the unit.'),
          q('q5', 'tf', 'It is fine to promise a placement before command approval if the employer is eager.', ['True', 'False'], [1], 'Never promise a placement before command approval.')
        ])
      ])
    ]),
    C('c3', 'Veterans Support Services', 'The services we offer, how referrals work and the partner resources we use most.', 30, [
      M('c3m1', 'Services and referrals', [
        L('c3l1', 'Services we offer', 'content', 'We help veterans and families with:\n- Career coaching and resume help.\n- Navigating benefits, by pointing people to accredited representatives (we do not file claims ourselves).\n- Connecting to housing, mental health, education and community resources.'),
        L('c3l2', 'How referrals work', 'content', 'When someone needs a service we do not provide:\n- Confirm what they need and get their permission to refer.\n- Choose a partner from the approved partner list.\n- Make a warm handoff: introduce them by email or call, with their consent.\n- Log the referral and follow up within 7 days.'),
        L('c3l3', 'VA.gov', 'link', 'The VA\'s main site is where veterans apply for and manage benefits. Know how to point people to it.', 'https://www.va.gov')
      ]),
      M('c3m2', 'Check your understanding', [
        Q('c3q1', 'Support services quiz', [
          q('q1', 'tf', 'We file VA disability claims for veterans.', ['True', 'False'], [1], 'We refer to accredited representatives; we do not file claims.'),
          q('q2', 'single', 'What must you get before making a referral?', ['A signed contract', 'The person\'s permission', 'A manager\'s signature', 'Nothing'], [1], 'Always get consent before referring.'),
          q('q3', 'single', 'When should you follow up on a referral?', ['Within 7 days', 'Within 30 days', 'Only if they call back', 'Never'], [0], 'Follow up within 7 days.')
        ])
      ])
    ]),
    C('c4', 'Policies and Compliance', 'Code of conduct, handling personal information, confidentiality, and safety and crisis escalation.', 45, [
      M('c4m1', 'Conduct and privacy', [
        L('c4l1', 'Code of conduct', 'content', 'Treat every service member, veteran, family member, partner and colleague with respect. No harassment, discrimination or retaliation. Avoid conflicts of interest: do not accept gifts from partner employers, and tell your team lead if you have a personal connection to someone you are helping.'),
        L('c4l2', 'Handling personal information (PII)', 'content', 'Personal information includes names with contact details, dates of birth, service records, health and benefits information.\n- Collect only what the task needs.\n- Never collect Social Security numbers, DoD ID numbers, medical or VA disability records unless a written process requires it.\n- Store files only in approved company storage, never on personal devices or personal email.\n- Report a possible data leak to your team lead the same day.'),
        L('c4l3', 'Confidentiality', 'content', 'What people share with us stays with the people who need it to help them. Do not discuss cases in public spaces or on social media, even without names.')
      ]),
      M('c4m2', 'Safety and crisis escalation', [
        L('c4l4', 'When someone is in crisis', 'content', 'If someone may be in immediate danger, call 911.\n\nIf a veteran, service member or family member is in emotional crisis or mentions thoughts of suicide, connect them to the Veterans Crisis Line: dial 988 then press 1, or text 838255. Stay with them if you can, and tell your team lead right after.\n\nYou are not expected to counsel. You are expected to connect.'),
        Q('c4q1', 'Policies quiz', [
          q('q1', 'multi', 'Which should you never collect in normal work? Select all that apply.', ['Social Security numbers', 'Preferred email address', 'DoD ID numbers', 'VA disability records'], [0, 2, 3], 'Collect the minimum. SSNs, DoD IDs and medical or disability records are off limits.'),
          q('q2', 'single', 'A veteran mentions thoughts of suicide. What do you do?', ['Change the subject', 'Connect them to the Veterans Crisis Line (988, press 1) and tell your team lead', 'Email them a resource next week', 'Post in the team chat asking what to do'], [1], 'Connect them right away and tell your team lead.'),
          q('q3', 'tf', 'Saving a client file to your personal laptop is fine if it is password protected.', ['True', 'False'], [1], 'Only approved company storage.'),
          q('q4', 'tf', 'A partner employer offers you a gift card as thanks. You should decline.', ['True', 'False'], [0], 'Do not accept gifts from partner employers.')
        ]),
        A('c4a1', 'Acknowledge the code of conduct', 'I have read the code of conduct, the personal information rules and the crisis escalation steps in this course, and I agree to follow them.')
      ])
    ]),
    C('c5', 'Tools and Systems', 'Email, file storage, case tracking and the channels the team uses.', 30, [
      M('c5m1', 'Your accounts and tools', [
        L('c5l1', 'Email and calendar', 'content', 'Use your organization email for all work. Turn on two-step sign-in on day one. Share your calendar with your team lead.'),
        L('c5l2', 'File storage', 'content', 'All files live in the shared drive, in the folder for your team. Client files go in the restricted client folder only. Never attach client files to email: share a link instead.'),
        L('c5l3', 'Case tracking walkthrough', 'video', 'Transcript: This walkthrough shows how to open a new case, log a call, record a referral and close a case. Every contact with a service member or veteran gets a note in the case record on the same day.'),
        L('c5l4', 'Communication channels', 'content', 'Use team chat for quick questions, email for anything with a partner, and a phone call for anything urgent or sensitive.')
      ])
    ], { order: 'modules' }),
    C('c6', 'Your Role', 'Responsibilities for your role and what we expect in your first 30, 60 and 90 days.', 20, [
      M('c6m1', 'Expectations', [
        L('c6l1', 'Your responsibilities', 'content', 'Your team lead will walk through the responsibilities for your role in your first week. Write down the three things your role exists to do, and confirm them with your team lead.'),
        L('c6l2', 'First 30, 60 and 90 days', 'content', '- 30 days: finish onboarding, shadow at least five calls or meetings, learn the tools.\n- 60 days: handle your own work with check-ins.\n- 90 days: work independently and suggest one improvement to how we work.'),
        Q('c6q1', 'Role check', [
          q('q1', 'single', 'By day 30 you should have:', ['Run a program alone', 'Finished onboarding and shadowed at least five calls or meetings', 'Recruited a new partner', 'Nothing in particular'], [1], 'Finish onboarding and shadow first.')
        ])
      ])
    ], { status: 'draft' }),
    C('c7', 'Policy Acknowledgment', 'Read and sign the policies every team member must accept.', 10, [
      M('c7m1', 'Sign the policies', [
        A('c7a1', 'Code of conduct', 'I have read and understand the We The People code of conduct and agree to follow it.'),
        A('c7a2', 'Personal information and confidentiality', 'I will collect only the personal information my work needs, store it only in approved systems, and keep what people share with us confidential.'),
        A('c7a3', 'Safety and crisis escalation', 'I know to call 911 for immediate danger, to connect people in crisis to the Veterans Crisis Line (988, press 1), and to tell my team lead right after.')
      ])
    ])
  ];

  const users = [
    { id: 'u-admin', name: 'Matt', email: 'matt@example.org', role: 'admin', cohort: '', team: [], active: true, created: ts(-60) },
    { id: 'u-mgr', name: 'Jordan Ellis', email: 'jordan.ellis@example.org', role: 'manager', cohort: '', team: ['co-win', 'co-vol'], active: true, created: ts(-60) },
    { id: 'u-dana', name: 'Dana Reyes', email: 'dana.reyes@example.org', role: 'learner', cohort: 'co-win', team: [], active: true, created: ts(-45) },
    { id: 'u-marcus', name: 'Marcus Lee', email: 'marcus.lee@example.org', role: 'learner', cohort: 'co-win', team: [], active: true, created: ts(-45) },
    { id: 'u-priya', name: 'Priya Shah', email: 'priya.shah@example.org', role: 'learner', cohort: 'co-win', team: [], active: true, created: ts(-20) },
    { id: 'u-tom', name: 'Tom Walker', email: 'tom.walker@example.org', role: 'learner', cohort: 'co-vol', team: [], active: true, created: ts(-50) },
    { id: 'u-alicia', name: 'Alicia Gomez', email: 'alicia.gomez@example.org', role: 'learner', cohort: 'co-vol', team: [], active: true, created: ts(-50) }
  ];
  const cohorts = [
    { id: 'co-win', name: 'SkillBridge staff, winter intake', desc: 'New program staff starting this winter' },
    { id: 'co-vol', name: 'Support volunteers', desc: 'Volunteers on the veterans support team' }
  ];
  const codes = { 'u-admin': 'ADMIN1', 'u-mgr': 'JE4K7P', 'u-dana': 'DR8M2Q', 'u-marcus': 'ML3T9W', 'u-priya': 'PS6H4N', 'u-tom': 'TW2X8C', 'u-alicia': 'AG7R5F' };
  users.forEach((u) => { u.acct = ''; u.invite = codes[u.id]; });
  const settings = { org: 'We The People', pass: 80, maxAttempts: 0, digestDay: 1, digestTime: '08:00', tz: 'America/New_York', signup: 'open', signupCohort: '', notify: ['u-admin'], lastDigest: '', lastReminder: '', siteUrl: 'https://claude.ai/artifact/JgYu8yguHxhBYzppgRpium' };

  const byId = Object.fromEntries(courses.map((c) => [c.id, c]));
  const enr = {};
  const outbox = [];
  const reqLessons = (c) => c.modules.filter((m) => m.required).flatMap((m) => m.lessons.filter((l) => l.required));
  let codeN = 0;
  const enroll = (uid, cid, assignedDaysAgo, dueIn) => {
    const id = 'e-' + uid.slice(2) + '-' + cid;
    const e = { id, uid, cid, ver: 1, by: 'u-admin', at: ts(-assignedDaysAgo, 10), due: day(dueIn), completedAt: '', completedVer: 0, lp: {}, attempts: [], acks: [], cert: null, flags: {}, ev: [{ t: ts(-assignedDaysAgo, 10), type: 'assigned', meta: 'Due ' + day(dueIn) }] };
    enr[id] = e;
    return e;
  };
  const user = (id) => users.find((u) => u.id === id);
  // work through n required lessons (or all) starting `startAgo` days ago, one lesson every few hours
  const work = (e, n, startAgo, opts = {}) => {
    const c = byId[e.cid];
    const ls = reqLessons(c);
    const todo = n === 'all' ? ls.length : n;
    let hour = 9;
    let d = -startAgo;
    for (let i = 0; i < todo && i < ls.length; i++) {
      const l = ls[i];
      const t = ts(d, hour);
      e.ev.push({ t, type: 'lesson_started', lid: l.id });
      if (l.type === 'quiz') {
        if (opts.failFirst) {
          const n = l.quiz.qs.length; let k = n - 1; while (k > 0 && Math.round(100 * k / n) >= l.quiz.pass) k--;
          const s = Math.round(100 * k / n);
          e.attempts.push({ lid: l.id, score: s, passed: false, answers: {}, at: t });
          e.ev.push({ t, type: 'quiz_attempt', lid: l.id, meta: 'Scored ' + s + '%, not passed' });
          if (opts.stopOnFail) return;
        }
        const s = 100;
        e.attempts.push({ lid: l.id, score: s, passed: true, answers: {}, at: t });
        e.ev.push({ t, type: 'quiz_attempt', lid: l.id, meta: 'Scored ' + s + '%, passed' });
      }
      if (l.type === 'ack') {
        const nm = user(e.uid).name;
        e.acks.push({ lid: l.id, name: nm, at: t });
        e.ev.push({ t, type: 'ack_signed', lid: l.id, meta: 'Signed as ' + nm });
      }
      e.lp[l.id] = { done: true, at: t };
      e.ev.push({ t, type: 'lesson_completed', lid: l.id });
      hour += 1;
      if (hour > 16) { hour = 9; d += 1; }
      if (i === ls.length - 1) {
        e.completedAt = t; e.completedVer = e.ver;
        codeN++;
        e.cert = { code: 'WTP-' + (7300 + codeN * 137) + '-' + ['KXQ', 'RMT', 'BVD', 'HNP', 'CJW', 'ZLE', 'FAS', 'GUY', 'PQR'][codeN % 9], at: t };
        e.ev.push({ t, type: 'course_completed', meta: 'Certificate ' + e.cert.code });
      }
    }
  };

  // Winter intake: assigned 30 days ago
  for (const cid of ['c1', 'c2', 'c4', 'c7']) work(enroll('u-dana', cid, 30, 14), 'all', 28 - ['c1', 'c2', 'c4', 'c7'].indexOf(cid) * 5);
  work(enroll('u-marcus', 'c1', 30, 14), 'all', 25);
  work(enroll('u-marcus', 'c2', 30, 14), 3, 12);
  work(enroll('u-marcus', 'c4', 30, 14), 1, 4);
  enroll('u-marcus', 'c7', 30, 14);
  enroll('u-priya', 'c1', 6, 2);
  enroll('u-priya', 'c2', 6, 20);
  enroll('u-priya', 'c4', 6, 20);
  enroll('u-priya', 'c7', 6, 20);
  // Volunteers: assigned 40 days ago
  work(enroll('u-tom', 'c1', 40, -10), 'all', 38);
  work(enroll('u-tom', 'c3', 40, -4), 2, 20);
  enroll('u-tom', 'c4', 40, -2);
  enroll('u-tom', 'c7', 12, 10);
  work(enroll('u-alicia', 'c1', 40, 5), 'all', 30, { failFirst: true, stopOnFail: true });
  work(enroll('u-alicia', 'c3', 40, 5), 'all', 22, { failFirst: true });
  work(enroll('u-alicia', 'c4', 40, 5), 4, 6);
  enroll('u-alicia', 'c7', 12, 10);
  // Team lead
  work(enroll('u-mgr', 'c1', 55, -20), 'all', 50);
  work(enroll('u-mgr', 'c4', 55, -20), 'all', 45);

  for (const e of Object.values(enr)) {
    const u = user(e.uid); const c = byId[e.cid];
    outbox.push({ id: 'm-a-' + e.id, at: e.at, kind: 'Assignment', to: u.email, subject: 'New course assigned: ' + c.title, body: 'Hi ' + u.name.split(' ')[0] + ',\n\nYou have been assigned "' + c.title + '". Please finish it by ' + e.due + '.\n\nOpen the onboarding site to get started.' });
    if (e.completedAt) outbox.push({ id: 'm-c-' + e.id, at: e.completedAt, kind: 'Completion notice', to: 'matt@example.org', subject: u.name + ' completed ' + c.title, body: u.name + ' completed "' + c.title + '" (version ' + e.completedVer + ').\nCertificate ID: ' + e.cert.code });
  }
  outbox.sort((a, b) => (a.at < b.at ? 1 : -1));
  const log = [{ t: ts(-40), by: 'u-admin', what: 'Loaded starter courses and sample people' }];
  return { cat: { users, cohorts, courses, settings, seeded: ts(0, 9) }, docs: [], enr, outbox, log };
}
if (typeof module !== 'undefined') module.exports = { buildSeed };
