// The scripted exchanges the brAIn pages play. Every one is something the app
// does today and is worded after the page that documents it, so a demo never
// shows a feature the reader cannot find. They are scripts, not recordings:
// the house, the names and the numbers are the ones the docs' screenshots use.
//
// A demo is a window (`where`), what the person says (`ask`), the steps brAIn
// works through, its answer, and optionally a card with buttons. `press` names
// the button the demo "selects", and `after` is what the card says once it has.

export const DEMOS = {
	fix: {
		tab: 'Fix it',
		icon: 'wrench',
		where: 'Ask',
		ask: 'The hallway light came on at 3am again. Find out why and fix it.',
		steps: [
			'Read the logbook for the hallway light',
			'Opened the trace for “Hall motion at night”',
			'Found it: the night rule sets no brightness, so the light uses its last one',
			'Edited the automation to 10% between 23:00 and 06:00',
			'Checked the configuration and reloaded automations',
		],
		answer:
			'Motion in the hall at 03:04 set off your night rule. The rule turns the light on without a brightness, so it came on at the 100% you left it at. It now comes on at 10% overnight.',
		card: {
			kicker: 'Change made',
			title: 'automations.yaml · Hall motion at night',
			rows: [
				['Before', 'light.turn_on'],
				['After', 'light.turn_on · brightness 10% · 23:00–06:00'],
			],
			buttons: ['Undo', 'Show the change'],
			after: 'Kept. Undo stays in History.',
		},
	},
	explain: {
		tab: 'Explain it',
		icon: 'chart',
		where: 'Insights',
		ask: 'Why is the nursery cold when we get up?',
		steps: [
			'Read 30 days of the nursery temperature',
			'Worked out when this house gets up on weekdays',
			'Compared the heating schedule with how fast that room warms',
		],
		answer:
			'Nothing is broken. On weekday mornings the nursery reads about 17.2 °C at 06:50, when somebody is first up, and it is asked for 20 °C. The heating starts too late for how slowly that room warms.',
		chart: true,
		card: {
			kicker: 'Problem · Act today',
			title: 'Nursery is still warming up when this house gets up',
			rows: [['Fix', 'Move the heating schedule for this room earlier by about 1 hour 35 minutes']],
			buttons: ['Add to To Do', 'Snooze', 'Ignore'],
			press: 0,
			after: 'On your To Do list.',
		},
	},
	automate: {
		tab: 'Automate it',
		icon: 'bolt',
		where: 'Morph · Ask or tell the house',
		ask: 'Whenever the front door opens after dark, turn the hall light on.',
		steps: [
			'Found the front door sensor and the Hall light',
			'Drafted the automation',
			'Replayed it over your last 30 days',
		],
		answer:
			'I read that as: when the front door opens between sunset and sunrise, turn on the Hall light. Nothing is switched on until you select Apply.',
		card: {
			kicker: 'Suggestion · You asked for this',
			title: 'Front door after dark → Hall light on',
			rows: [
				['Replay', 'Over the last 30 days it would have fired 9 times'],
				['You', 'Had already done the same on 4, and the opposite on 1'],
			],
			buttons: ['Apply', 'Snooze', 'Ignore'],
			press: 0,
			after: 'Applied and reloaded. Undo',
		},
	},
	make: {
		tab: 'Make it',
		icon: 'cube',
		where: 'Ask · with BRUH Bambu Studio',
		ask: 'Design a 40 mm knob for a 6 mm D-shaft and print two.',
		steps: [
			'Designed the part in the Design tab',
			'Sliced it with Bambu Studio',
			'Sent two copies to the X1',
		],
		answer:
			'The knob is designed, sliced and on the printer. I am watching the camera for a failed print while it runs.',
		card: {
			kicker: 'BRUH Bambu Studio',
			title: 'knob-40mm-d6.3mf · 2 copies',
			rows: [
				['Printer', 'X1 · printing'],
				['Left', '1 h 36 min'],
			],
			progress: 0.34,
			buttons: ['Pause', 'Open the design'],
			after: '',
		},
	},
	say: {
		tab: 'Say it',
		icon: 'mic',
		where: 'Voice · Assist',
		voice: true,
		ask: 'Remember that we call the office lamp the beacon.',
		steps: ['Saved one fact to memory'],
		answer: 'Got it. The office lamp is the beacon.',
		followUp: {
			ask: 'Turn on the beacon.',
			answer: 'The beacon is on.',
		},
	},
	reshape: {
		tab: 'Reshape it',
		icon: 'grid',
		where: 'Morph · Tell brAIn',
		ask: 'Make the cans card wider and put it at the top of the kitchen.',
		steps: [
			'Took a picture of the card',
			'Read dashboard.yaml',
			'Changed dashboard.yaml',
		],
		answer: 'Made the cans card wider and moved it to the top of the kitchen.',
		card: {
			kicker: 'Dashboard',
			title: 'Changed the card “Cans” in Kitchen',
			rows: [
				['Home Assistant', 'Not changed'],
				['GitHub', 'Nothing sent'],
			],
			buttons: ['Keep', 'Undo', 'Tell it more'],
			press: 0,
			after: 'Kept. Every version stays in the list.',
		},
	},
};

// What the house checks find on their own. Each line is a real check's kind of
// finding; the wording follows the cards in the screenshots.
export const FEED = [
	{ tone: 'red', title: 'Kitchen Leak is reporting water', meta: 'Sent to the phone you chose, through quiet hours', tag: 'Alarm' },
	{ tone: 'amber', title: 'Back door battery has reported nothing since 26 July', meta: 'It never said “low”. It just stopped.', tag: 'Problem' },
	{ tone: 'amber', title: 'The hall automation points at a sensor that no longer exists', meta: 'brAIn can fix this', tag: 'Problem' },
	{ tone: 'blue', title: 'Garage freezer has been creeping up a degree a week', meta: 'Measured against what is normal here', tag: 'Drift' },
	{ tone: 'blue', title: 'Turn the porch light off at 23:10 on weekdays?', meta: 'You did it yourself on 9 of the last 12 weekdays', tag: 'Suggestion' },
	{ tone: 'green', title: 'The freezer door has been open since 23:30', meta: 'One line before bed, not an alarm', tag: 'Tonight' },
];

// The prompts that drift past on the overview. Grouped only so a row holds a
// mix; every one is from the page that documents it.
export const PROMPTS = [
	'Why did the hallway light come on at 3am?',
	'Print three freezer-bag labels for bolognese',
	'Rename every switch in the garage to what it controls',
	'Tell me when the tumble dryer finishes',
	'Design my evening for the living room',
	'Is anyone still in the garage?',
	'Start the Joule at 57 for two hours',
	'Group the kitchen and the lounge and play my Discover Weekly',
	'Clean up the entities left behind by the Hue bridge I removed',
	'Add a DHT22 on GPIO4 to the garage sensor and install it',
	'Always turn the heating down when nobody is home',
	'Add my usual order plus oat milk to the cart',
	'Start the Friday party on the den speaker',
	'Add a card with the washer and dryer and how long they have left',
	'Something’s wrong with my energy dashboard',
	'Teleport Alex to Sam and make it day',
	'Write an automation that turns the towel rail on when the shower humidity spikes',
	'Which app is using the most memory?',
	'Why does the porch light keep dropping off Wi-Fi?',
	'Log two pounds of tomatoes',
	'Remember that the garage fridge is meant to run 24/7',
	'Show the driveway camera in Garage',
];

// The line of prompts the hero types, each with the one-line outcome.
export const HERO_PROMPTS = [
	{ q: 'Why did the hallway light come on at 3am? Fix it.', a: 'Read the trace, found the cause, fixed the automation. Undo is one press.' },
	{ q: 'Why is the nursery cold when we get up?', a: 'The heating starts 1 h 35 min too late for that room. Here is the chart.' },
	{ q: 'Whenever the front door opens after dark, turn the hall light on.', a: 'Written, replayed over your last 30 days, waiting for your Apply.' },
	{ q: 'Design a 40 mm knob for a 6 mm D-shaft and print two.', a: 'Designed, sliced and on the printer.' },
	{ q: 'Make the thermostat the full width of the room.', a: 'Dashboard changed. Keep or Undo.' },
];

// A small icon set, so the pages do not depend on which emoji a phone draws.
// 24×24, stroke icons.
export const ICONS = {
	wrench: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z',
	chart: 'M4 19V5M4 19h16M8 15l3-4 3 2 4-6',
	bolt: 'M13 2 4 14h7l-1 8 9-12h-7z',
	cube: 'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10',
	mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
	grid: 'M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z',
	eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
	chat: 'M4 5h16v11H9l-5 4z',
	memory: 'M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3M6 6h12v12H6zM10 10h4v4h-4z',
	phone: 'M7 2h10v20H7zM11 18h2',
	shield: 'M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z',
	undo: 'M9 7 4 12l5 5M4 12h10a6 6 0 0 1 0 12',
	puzzle: 'M10 3h4v3a2 2 0 1 0 4 0h3v5h-3a2 2 0 1 0 0 4h3v5h-5v-3a2 2 0 1 0-4 0v3H5v-5h3a2 2 0 1 0 0-4H5V6h5z',
	home: 'M3 11 12 3l9 8v10h-6v-6H9v6H3z',
	spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z',
	check: 'M5 12l5 5 9-10',
	clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
	terminal: 'M3 5h18v14H3zM7 9l3 3-3 3M12 15h5',
	heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
	music: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
};
