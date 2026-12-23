/*
  Everything the character says. Change any words you like, add lines, delete lines.
  It picks from each list by itself and doesn't repeat a line in the same visit.
*/
export const LINES = {
  // the very first hello, and what it says to someone who has been here before
  hello: ["Hi. I'm Reem's logo. I grew eyes and now I live here."],
  back: ['You came back. I kept the lights on.', 'You again. Good.'],
  tip: ['Click me and we can talk. Or pick me up, I like flying.'],
  night: ["It's really late. One more page, then bed."],

  // what it says on each page ('/work/*' = any project it has no own line for)
  pages: {
    '/': ['Pick a CD. The computer still works, I checked.', 'Every CD is one kind of work. UX, UI, coding, branding.', 'Scroll down, there is a whole room under this desk.'],
    '/work': ['All her projects are on this page.', 'Hover over a cover and I will tell you what it is.', 'Looking for something? Type it up there.', "Coding and branding are my favourites. I'm a logo, so I'm biased."],
    '/work/*': ['Scroll. The good screens are further down.', 'Click a screen and it gets big.', 'I spent a lot of time inside this one.'],
    '/folders': ['Hover over a folder. There are papers inside.', 'Four folders. I sorted them myself.'],
    '/folders/*': ['Watch the folder while you scroll.', 'Pull something out. She has copies.'],
    '/about': ['Reem drew me. This page is about her.', 'She designs it, then she codes it. I have seen both.', 'She runs marketing for GDG at her university. And HR for a club. And me.'],
    '/skills': ['I jumped on every one of these keys.', 'Figma first. Then she opens the code editor and nobody sees her for a day.', 'She uses these to make things like me.'],
    '/experience': ['Three roles, and she still has all of them.', 'Clubs, events, deadlines. She likes it, I think.'],
    '/education': ['I stamped these.', 'She graduates in May 2027. I am getting a tiny hat.', 'Click a certificate to read it.'],
    '/resume': ['The whole story on one page. Print it, I love printers.', 'Paper version. Very serious. I put my glasses on.'],
    '/services': ['Open one. They unfold.', 'Research, screens, prototypes, code, logos. One Reem.'],
    '/process': ['Five steps. Scroll and they go sideways.', 'Step three is the messy one. Best one.'],
    '/contact': ['Write to her. She answers within two days.', 'I carry the letters.', 'She is open to internships and freelance work.'],
    '/vr': ['Put your headset on. I am in there too.'],
    '404': ['There is nothing here. I looked.'],
  },

  // things it can say on any page, when it feels like talking
  anywhere: [
    'I change clothes on every page. Have you noticed?',
    'Press a button. They really go down.',
    'Throw me. I land well.',
    'She has a business card you can scan. I climb out of it.',
    'In the VR room I am as tall as a chair. Come see.',
    'Listen, map, sketch, polish, build. That is how she works. Then a nap.',
    'If someone has to think about the interface, it is not done yet. She says that.',
    'Pink and black. My idea. Fine, her idea.',
    'She graduates in May 2027. I will cry a little.',
    'I would hire her. But I am a logo.',
    'Every page change is a small show. I am in all of them.',
    'The computer on the first page plays CDs. Real ones. Well.',
    'My left eye likes you.',
    'You can write to her from the Contact page. I deliver.',
  ],

  // when someone stops on a project (by its address: /work/this-part)
  projects: {
    'flickr-redesign-research': 'Flickr, looked at properly. History first, then new wireframes.',
    'museum-booking-ux': 'A museum ticket in five steps. No getting lost.',
    'tazkarti-wireframes': 'Finding an event near you and buying the ticket on your phone.',
    'tv-os-ui': 'A whole TV system. Made to be read from the sofa.',
    'todo-list-app': 'A to-do app in navy and pink. She uses pink a lot. Thank you, Reem.',
    'survey-app-ui': 'A survey for teachers, in Arabic and English.',
    'mclaren-egypt-website': 'Pick a colour for the car. I tried all of them.',
    'fencing-federation-website': 'News, results and rankings for Egyptian fencing. En garde.',
    'kaffa-house-website': 'A coffee shop you can order from. Smells like HTML.',
    'grao-identity': 'Coffee again. This time the logo, the cups and the uniforms.',
    'dreem-rebranding': 'A new look for a dessert brand from 1991. I got hungry.',
    'cubism-logo-series': 'Three logos. My cousins.',
  },

  // when it sits down on something
  places: {
    '.x-cta-btn': ['This key goes all the way down. Try it.'],
    '.portrait': ["That's Reem. Say hi."],
    '.cert': ['Nice frame, this one.'],
    '.pj-window': ['This one moves. Press play.'],
    '.subnav-inner': ['More rooms this way.'],
    '.x-mini': ['Comfortable, this one.'],
    '.sk-card': ['I can feel the pixels.'],
    '.tl-card': ['Good view from up here.'],
  },

  // buttons, by the words on them
  buttons: {
    'insert disc': 'Do it. I love the sound.',
    'put it back': 'Fine. Pick another one.',
    'see it in 3d': 'Careful. In there I can jump out of a card.',
    'send message': 'I will run with it.',
    'print': 'Real paper!',
    'read my resume': 'One page. Promise.',
    'see all work': 'The big pile.',
    'about me': 'You will like her.',
  },

  // things people do
  scrollEnd: ['This is the floor. I live here.', 'You reached the end. Want to see something else?'],
  fall: ['Woah.', 'Hey, I was sitting there.', 'Slow down!'],
  lift: ['Oh. Up we go.', 'I can see your cursor from here.', 'Put me somewhere nice.'],
  thrown: ['Again!', 'Ten out of ten.', 'My eyes are still spinning.'],
  wake: ['I was not sleeping.', 'Hm? Yes. Working.'],
  menu: ['Choose a track.', 'All the rooms are in here.'],
  copied: ['Copied. Now write her something nice.'],
  empty: ['Nothing. I looked under the desk too.'],
  name: (n) => `Hi, ${n}. I'm the logo.`,
  typingEmail: ["I'm not looking.", 'Eyes closed. Go on.'],
  typingLong: ['This is getting good.', 'Keep going, I am reading along.'],
  sent: ['Got it! Running!'],
  failed: ['Hm, that did not go out. Check the red bits.'],
  found: (n) => (n === 1 ? 'One left. Must be the one.' : `${n} of them.`),

  // the talk you get when you click it
  talk: {
    open: ['Yes?', 'What do you need?', 'I am listening. I have no ears, but I am listening.'],
    who: ['Reem Ahmed. UI/UX designer, final year at EUI in Egypt.', 'She designs interfaces that feel obvious, then builds them in React.', 'She is open to internships and freelance work right now.'],
    show: ['Come, this one.', 'I know exactly which one.', 'Follow me.'],
// its tricks: the words on the keys, and what it says afterwards
    tricks: {
      ask: ['Which one?', 'I have been practising.', 'Pick one. Stand back.'],
      names: { hat: 'Magic hat', juggle: 'Juggle CDs', cannon: 'Cannon', shapes: 'Change shape', gravity: 'Gravity off', skate: 'Loop ride', write: 'Giant pencil', giant: 'Come closer' },
      after: {
        hat: ['Nobody knows how I do it. Me neither.'],
        juggle: ['Four discs, two eyes, no hands.'],
        cannon: ['Always bring a parachute.'],
        shapes: ['Being a logo is a flexible job.'],
        gravity: ['I put everything back. I think.'],
        skate: ['I ride keys. Everyone else just presses them.'],
        write: ['She lets me write on the walls.'],
        giant: ['Good as new. Please do not tell Reem.'],
      },
      knock: 'Hello? Anyone in there?',
      crack: 'That was already there.',
    },
    still: ['Your device asks for less motion, so I did it in my head. It was great.'],
    quiet: ['Okay. I will just sit here.'],
    loud: ['Finally. I had so much to say.'],
    next: { '/': ['/work', 'All the work'], '/work': ['/process', 'How she works'], '/about': ['/experience', 'Where she has been'], '/skills': ['/work', 'Skills in use'], '/experience': ['/education', 'What she studied'], '/education': ['/resume', 'The one-page version'], '/services': ['/process', 'The five steps'], '/process': ['/contact', 'Say hi to her'], '/folders': ['/work', 'All the work'], '/resume': ['/contact', 'Write to her'], '/contact': ['/work', 'All the work'] },
  },
}
