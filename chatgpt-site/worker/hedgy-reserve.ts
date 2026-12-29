import type {HedgyConcept} from './hedgy-ideas.ts';

// Each is consumed once. Keep these independent of the model/search transport.
export const reserveStories:HedgyConcept[]=[
 {
  id:'chocolate-sugar-bloom',lane:'everyday mysteries',name:'Why a cold chocolate bar turned white',heroItem:'chocolateBar',world:'kitchen',setting:'a warm kitchen',tag:'SugarBloom',
  hook:'Why did white specks appear on this chocolate bar?',payoff:'The sugar stayed behind',
  beats:['Hedgy unwraps a cold chocolate bar in a warm, humid kitchen. Tiny drops appear on the surface.',
   'The drops dissolve a little sugar from the chocolate. Then the water evaporates.',
   'The sugar stays behind and forms tiny crystals. That pale, dusty coating has a name, sugar bloom.'],
  context:'Fat can also leave a pale coating. Here the clue is the moisture on the cold bar.',
  reveal:'Follow the bar from cold to warm. Use a magnifier and labels for the surface changes. Distinguish sugar bloom from fat bloom.',
  source:'https://blogs.extension.iastate.edu/answerline/2023/11/07/chocolate-shelf-life-storage-and-bloom/'
 },
 {
  id:'postal-santa-anonymous-delivery',lane:'hidden journeys',name:'The gift sent without knowing the address',heroItem:'gift',world:'shop',setting:'a postal counter',tag:'OperationSanta',
  hook:'How can a stranger mail a gift without your address?',payoff:'The post office knows the address',
  beats:['Hedgy wants to send a gift to a child whose letter he found through USPS Operation Santa.',
   'The Postal Service hides personal details before sharing letters online. Hedgy adopts one and gets a code.',
   'At the post office, a clerk scans the code to route the package. The gift can reach the family without Hedgy seeing their address.'],
  context:'People volunteer to adopt letters. Sending a letter does not guarantee a gift.',
  reveal:'Follow one gift from the volunteer to the clerk. Show the phone handoff and destination without displaying an address.',
  source:'https://about.usps.com/holidaynews/pdf/USPS_OPS_How-Ship_85x11_508.pdf'
 },
 {
  id:'britain-calendar-reform',lane:'everyday mysteries',name:'The September with only nineteen days',heroItem:'calendar',world:'office',setting:'a British office in 1752',tag:'CalendarHistory',
  hook:'How did September lose eleven days overnight?',payoff:'The dates jumped ahead',
  beats:['In Britain in 1752, people went to bed on September second. The very next day was September fourteenth.',
   'The old calendar counted too many leap years. Over centuries, its dates had drifted away from the seasons.',
   'Britain switched to the Gregorian calendar and skipped eleven dates to catch up. That September had just nineteen days.'],
  context:'Countries made the switch in different years and skipped different numbers of dates.',
  reveal:'Keep the calendar fixed. Show September 2 and September 14 on consecutive days. The labels jump, time passes normally.',
  source:'https://www.timeanddate.com/calendar/julian-gregorian-switch.html'
 },
 {
  id:'incandescent-waste-heat',lane:'everyday mysteries',name:'Where the energy in an old bulb goes',heroItem:'bulb',world:'home',setting:'a lamp at home',tag:'Lighting',
  hook:'What does an old light bulb make more of than light?',payoff:'Most energy becomes heat',
  beats:['Hedgy turns on an old incandescent bulb. The room lights up, but that glow accounts for only a small part of the electricity.',
   'Inside the bulb, electricity heats a thin wire until it glows. About ninety percent of the energy goes into heat.',
   'An LED makes light a different way. It can light the same room using much less electricity.'],
  context:'Compare lamps with equal light output. The percentage is approximate and refers to incandescent bulbs.',
  reveal:'Use a split to show heat and light, then compare electricity for equal brightness.',
  source:'https://www.energy.gov/sites/prod/files/guide_to_energy_efficient_lighting.pdf'
 },
 {
  id:'tree-ring-drought-record',lane:'everyday mysteries',name:'A drought recorded inside a tree',heroItem:'tree',world:'park',setting:'a dry hillside in a park',tag:'TreeRings',
  hook:'How can a tree remember a drought?',payoff:'Dry years can leave narrow rings',
  beats:['Hedgy finds a skinny ring between two wide ones inside a tree. Each ring marks a year of growth.',
   'On this dry hillside, a shortage of water can slow growth. That year the tree adds a thinner layer of wood.',
   'Scientists compare rings from many trees. A shared pattern of narrow rings can help them trace a drought long before weather stations arrived.'],
  context:'A single narrow ring is not proof. Temperature and other local conditions can affect growth too.',
  reveal:'Compare growth across wet and dry years, then pull back to compare several trees. Show the uncertainty.',
  source:'https://gml.noaa.gov/outreach/info_activities/pdfs/PSA_tree_rings.pdf'
 }
];
