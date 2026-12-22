/*
  Everything the character says in the dashboard. Change any words you like, add lines, delete lines.
  It picks from each list by itself and doesn't repeat a line in the same visit.
*/
export const LINES = {
  hello: ["Hi Reem. It's me. I work here now too."],
  back: ['Hi Reem.', 'Back to work?', 'I watered the server. Is that not a thing?'],
  tip: ['Click me if you need something. I know where everything is.'],
  night: ["It's really late, Reem. Save and go to bed."],

  // what it says on each page
  pages: {
    '/': ['Everything on one page. I like it here.', 'What are we changing today?'],
    '/messages': ['The letters people sent you. I carried them.', 'Answer them soon. You promised two days.'],
    '/t/projects': ['Your projects. I sit on them at night.', 'The number on the left is the order on the website.', 'Good covers get more clicks. I watch people.'],
    '/t/categories': ['Every folder here is also a CD in the VR room.'],
    '/t/services': ['What you do, in short words.'],
    '/t/skills': ['Every skill becomes a key you can jump on. I tried.'],
    '/t/experience': ['The busy page. You did all that and studied.'],
    '/t/education': ['Upload the certificate and I will stamp it.'],
    '/t/process_steps': ['Step three is still the messy one.'],
    '/profile': ['This is you. Nice photo.', 'Your email is written here. Check it is the right one.'],
    '/vr': ['I live in this one. I am very big there.', 'Change something, save it, then put the headset on.'],
    '/t/pages': ['The words on every page. Short ones are better.'],
    '404': ['There is nothing here. I looked.'],
  },
  anywhere: ['Nothing goes live until you press save.', 'I can hold something if you want.', 'You drew me with very short legs, you know.', 'Drink some water.', 'Pick me up. Just for a second.', 'When you save, I get to jump. So save a lot.'],

  // when it sits down on something
  places: { '.stat': ['Good numbers, these.'], '.side-brand': ['That is my old photo.'], '.modal': ['Think about it.'] },

  // buttons, by the words on them
  buttons: { 'sign out': 'Already?', 'new ': 'Ooh. Something new.', 'open website': 'Say hi to me over there.', 'open vr': 'See you inside.', 'reset': 'That puts the old words back.', 'save': 'Yes. Do it.' },

  // things that happen
  saved: ['Saved! It is live.', 'Done. The website has it.', 'Saved. That deserves a jump.'],
  added: ['A new one! It is on the website.'],
  deleted: ['Gone. I said goodbye for you.'],
  copied: ['Two of them now.'],
  failed: ['That did not save. Read the red one, then try again.'],
  asking: ['Are you sure? There is no undo.'],
  editing: ['Take your time. I will hold the page.', 'I am reading along.'],
  typingLong: ['Good. Shorter would be even better.', 'People read the first line. Make it a good one.'],
  upload: ['Nice picture.'],
  scrollEnd: ['That was everything.'],
  fall: ['Woah.', 'Hey, I was sitting there.'],
  lift: ['Oh. Up we go.', 'I can see all your files from here.', 'Put me somewhere nice.'],
  thrown: ['Again!', 'Ten out of ten.', 'My eyes are still spinning.'],
  wake: ['I was not sleeping.', 'Hm? Yes. Working.'],

  // the talk you get when you click it
  talk: {
    open: ['Yes?', 'What do you need?', 'I am listening. I have no ears, but I am listening.'],
    mail: (n) => (n === 0 ? 'No new messages. All answered.' : n === 1 ? 'One new message. Go and read it.' : `${n} new messages. Go and read them.`),
    todo: (t) => `Still to do: ${t}`,
    alldone: 'And the setup list is finished. You did it all.',
    trick: ['Watch this.', 'Do not try this at home.'],
    quiet: ['Okay. I will just sit here.'],
    loud: ['Finally. I had so much to say.'],
  },
}
