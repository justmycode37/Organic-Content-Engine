# Silicon Footnote: topic slate for r42–r51

Research snapshot from 19 December 2026. This builds on `chatgpt-site/scripts/silicon-footnote/VIRAL-RESEARCH.md`, dated 12 December 2026.

## Method

- **Candidates.** I screened 72 candidate stories. Each got a **demand** search on YouTube (`ytsearch30`, a documentary-style query) and a separate **footage** search using news, hearing or raw-video wording. The older events got a third footage search. Raw JSON is in `research2/topics/`: `d-*` holds the demand searches, and `f-*`, `g-*` and `h-*` hold the footage searches. The queries are in `qall.tsv` and `q3.tsv`, and the stats are in `demand.json`.
- **Demand** is the views of the top result and the median of the top five results that run at least 6 minutes. Query wording affects these numbers, so read them as order-of-magnitude signals.
- **Footage** means clips we can cut news-style: local and national TV, AP Archive, CNBC, Bloomberg, BBC, hearings, raw video and interviews. Documentary episodes like *Mayday* and Mentour Pilot are listed only as competitors and never as footage.
- **Timeliness** was checked with web searches on 19 December 2026. The sources are at the end of this file.
- **Saturation trend.** Many older topics (Qantas 72, QuadrigaCX, Juicero, Quibi, Gimli) now show dozens of 0–1k-view "faceless" uploads from 2025–26. The *search* space is crowded, but none of those uploads perform. Packaging and real footage are what set a film apart.

## Ranked top 20

| # | Story | Slot | Top video | Top-5 median | Definitive 10M+? | Usable footage | Timeliness (Dec 2026–Feb 2027) | Risk |
|---|---|---|---:|---:|---|---|---|---|
| 1 | **Wirecard: €1.9B that never existed, and the COO who became a Russian spy** | Fraud | 4.7M (Fern) | 1.34M | No | Abundant | **Braun verdict 14 Jan 2027** (prosecutors want 13 yrs) | Medium (Braun unconvicted, denies) |
| 2 | **Qantas 72: the plane that tried to crash itself** | Deadly software / aviation | 16.2M (7News, *news* piece) | 0.63M | Only a news feature, no doc | Good | Nov-2025 A320 "solar radiation" recall of ~6,000 jets gives the open fact | Low |
| 3 | **Cybertruck: built for 250,000 a year, selling about 20,000** | Product disaster | 41.2M (stunt) / 2.9M (WSJ) | 4.44M | Story side: no | Abundant (window smash 4.4M) | **Production wind-down announced Nov 2026**, ends mid-2027 | Medium (Musk; stick to filings/recalls) |
| 4 | **ILOVEYOU: the $10B virus that broke no law** | Hacker | 11.5M (NationSquid) | **6.27M** | Yes (11.5M), but it's an animated explainer | Good (AP Archive ×6, ABS-CBN) | Weak | Low |
| 5 | **Starliner: the 8-day mission that lasted 9 months** | Space / software | 3.3M | 0.94M | No | Abundant | **Starliner-1 uncrewed launch due Dec 2026/Jan 2027** | Low |
| 6 | **Bybit / Lazarus: North Korea's $1.5B heist** | Cyber | 2.6M; Bangladesh 11.6M | 1.26M (Lazarus) | Bangladesh angle saturated; Bybit isn't | Abundant (CNBC, CNN, BBC, WSJ) | **2nd anniversary 21 Feb 2027**; Bybit sued DPRK (Aug 2026) | Low |
| 7 | **Bitfinex: $4.5B in stolen bitcoin, a rapper and a husband** | Hacker + fraud | 3.3M (CNBC) | 0.36M | No | Abundant | **Both released early** (Morgan Oct 2025, Lichtenstein Jan 2026) | Low (both pleaded guilty) |
| 8 | **Gimli Glider: a metric mistake left a 767 with no fuel** | Engineering / aviation | 7.2M (Mayday) | **3.29M** | No (only Mayday) | Medium-good (CBC, 1983 news) | None | Low (no deaths) |
| 9 | **Grok: one prompt change made "MechaHitler"** | AI gone wrong | 4.6M | 1.14M | No | Abundant | EU DSA, Ofcom, Irish DPC and Paris probes still open | **High** (antisemitism, sexual deepfakes, Musk) |
| 10 | **Juicero: the $400 juicer you could squeeze by hand** | Product disaster | 4.1M; Bloomberg clip 5.1M | 0.76M | No | Good | None | Low |
| 11 | Twitter hack 2020: a 17-year-old ran Obama's account | Hacker | 4.9M (Fern) | 0.56M | No | Abundant | Weak | Low-med (juvenile plea) |
| 12 | Überlingen: TCAS said climb, the controller said descend | Automation / aviation | 6.1M | **2.91M** | No | Medium | 25th anniversary is July 2027 (outside the window) | **High** (45 children killed, revenge killing) |
| 13 | Ashley Madison: 37M exposed, the hackers never found | Hacker mystery | 4.7M | 1.50M | No | Good (Toronto Police presser) | Weak | High (suicides, privacy) |
| 14 | Tesla Autopilot: the $243M Benavides verdict | AI / automation | 2.0M | 1.07M | No | Abundant (local TV) | Appeal pending; judge upheld the verdict in Feb 2026 | Med-high (Tesla litigious; a death) |
| 15 | Kim Dotcom: the raid filmed from a helicopter | Hacker / piracy | 8.2M (VICE) | 0.45M | Near | Good (raid video) | Lost NZ appeal July 2026; extradition could land | Medium |
| 16 | Kevin Mitnick: "he could start a war by whistling" | Hacker | 6.9M | **4.12M** | Saturated (4 videos >1.8M) | Weak 1990s news, many interviews | None | Low |
| 17 | American 965: one letter in the FMS killed 159 | Automation / aviation | 7.4M | 2.13M | No | Medium (AP Archive ×6) | Anniversary is 20 Dec, too soon | Med (deaths) |
| 18 | Post Office Horizon: a bug that jailed postmasters | Deadly software | 1.0M | 0.48M | No | Abundant | Inquiry volumes 2+ pending | Medium |
| 19 | Arecibo: the telescope that pulled itself apart | Engineering | 9.4M (Practical Eng.) | 0.83M | Yes (9.4M) | Spectacular but short | 6th anniversary just passed | Low |
| 20 | ChatGPT invented six cases, and a lawyer filed them | AI gone wrong | 6.1M (LegalEagle) | 0.02M | No | Medium | 220+ fake-citation cases; $110k Oregon sanction (2026) | Low-med |

### Dropped from the 72 (main reason)

- **Saturated, or not a tech story:** Concorde (Mentour 16.3M), Helios 522 (2.7M median, but news footage is only AP and TomoNews), xz (Veritasium 17M), Therac-25 (Kyle Hill 7.1M, little footage), QF32 (heroics, not failure).
- **Overlap with films we've already made:** Terra/Do Kwon (1.15M), Celsius (1.73M; Coffeezilla owns it), OneCoin, Bitconnect. These are the FTX/Nikola fraud lane again. CrowdStrike is already covered ("21 inputs").
- **Thin demand (<0.4M ceiling or ~0 median):** Ariane 5, Mars Climate Orbiter, Patriot/Dhahran, Zillow, Air Canada chatbot, Builder.ai, Arup deepfake, Robodebt, Dutch childcare scandal, Colonial, Equifax (one John Oliver hit), Yahoo, Mt Gox, Howells landfill, Dieselgate, Boeing 787, GM ignition, IBM Watson, Replit, Bing Sydney, MGM/Scattered Spider (0.6M top, despite good footage and 2026 sentences).
- **Medium demand, weaker story or footage:** SolarWinds (hearing-heavy), NotPetya, Sony, Cambridge Analytica (political), Mirai, Morris, QuadrigaCX (CBC only; flooded by faceless uploads), Y2K, Quibi, Takata (1.0M, but footage is low-view hearing clips), Habsheim (one crash clip), Challenger/Columbia/Apollo 1/Hubble (low median for our angle).
- **Sensitive, with poor fit:** Character.AI (a teen suicide), Tay (offensive footage, Internet Historian 9.5M).

---

## The top 20 in detail

### 1. Wirecard: the €1.9 billion that never existed
- **Demand:** top is 4.7M (Fern, *The Hunt for Europe's Most Wanted Criminal*); top-5 median 1.34M. Simplicissimus has 2.2M (German) and Bloomberg Originals 0.7M. The big videos date from 2023–24, so there is momentum.
- **Gap:** no English 10M+ video, and the existing ones are either the manhunt (Fern) or the accounting fraud. Nobody joins the **fake Asian "third-party acquirer" business** to **Marsalek's Russian spy ring**, which the UK convicted in 2025, and then to **the January verdict**.
- **Footage:**
  - Bloomberg Originals, *The Double Life of Wirecard's Fugitive Executive* (13:02) https://youtu.be/5HFmizbDIEI
  - DW News, *Wirecard scandal: How fraudsters built a financial giant* (6:10) https://youtu.be/YkHFxggm_pU
  - DW News, *UK suspects Wirecard's Jan Marsalek of spying for Russia* (3:55) https://youtu.be/bnBFDveImko
  - tagesschau, *Ex-Wirecard manager Marsalek tracked down in Moscow* (14:27) https://youtu.be/zHNOsOCbKcY
  - WELT, *Hideout in Moscow: Germany demands extradition* (0:53) https://youtu.be/zdZBn7PefTw
  - Also in reach: the Braun trial-opening coverage from Dec 2022 and the verdict-day coverage on 14 Jan 2027.
- **Story:** CEO Markus Braun and COO Jan Marsalek ran a DAX-30 payments company worth €24B. Visceral moment: auditors ask two Philippine banks for the €1.9B, and the banks reply that the documents are forged. Marsalek flies out on a private jet the next day. Paradox: Germany's tech champion had no technology behind its biggest revenue line, and the regulator investigated the *FT journalist* instead. Stakes: €1.9B, a €24B collapse, a spy network. The ending is the verdict.
- **Hook (outcome first):** "On June 18, 2020, Wirecard's auditors learned that €1.9 billion didn't exist. By the next evening, the man who ran the business was on a private jet out of Austria. He resurfaced in Moscow."
- **Titles:** *€1.9 Billion Never Existed. Its COO Became a Spy.* (48) · *The Tech Giant Built on Money That Wasn't There* (47) · *Germany's $26 Billion Fintech Was a Fake* (41)
- **Timeliness:** prosecutors asked for 13 years for Braun on 10–11 Dec 2026, and **the verdict is scheduled for 14 Jan 2027**. Make this r42 and either publish just before the verdict or update the ending the same day.
- **Risk:** **legal (medium).** Braun is unconvicted and denies the charges, so use "accused" and "prosecutors say" until 14 Jan. Marsalek is a fugitive who has not been tried. The Bulgarian spy-ring members (Roussev and others) were convicted in the UK in 2025.

### 2. Qantas 72: the plane that tried to crash itself
- **Demand:** top is 16.2M, the 7News Spotlight interview with captain Kevin Sullivan, which is a news feature. The top-5 median is 0.63M, with TheFlightChannel at 0.58M and the Sydney Morning Herald at 1.0M. The topic has been proven since 2021 and is not saturated by documentaries.
- **Gap:** no long-form explainer joins QF72 (2008, A330) to the **Nov 2025 Airbus A320 recall**, when about 6,000 jets were patched after a JetBlue A320 dived on corrupted ELAC data that Airbus blamed on solar radiation. That gives the film a recent footage bookend.
- **Footage:**
  - 7News Spotlight, *QF72: Meet hero pilot Kevin Sullivan* (40:25) https://youtu.be/0cS1SMptlnQ
  - Sydney Morning Herald, *When 'psycho' automation left this pilot powerless* (5:07) https://youtu.be/2cSh_Wo_mcY
  - Airline News with Geoffrey Thomas, *QF72 Accident – Top Gun Pilot Speaks* (48:35) https://youtu.be/Cqo1u2XHalI
  - ABC News (Australia), *Passengers speak of terrifying Qantas ordeal* (1:53) https://youtu.be/3IRceutGDp8 (check that this is QF72 and not QF30/QF32)
  - news.com.au, *Why the Airbus A320 had a major recall* (1:16) https://youtu.be/XIt5zYnFLFY
  - NEWS9, *Airbus Grounds 6,000 A320 Jets After Flight-Control Flaw* (5:55) https://youtu.be/B19-Vct8BAs
- **Story:** on 7 Oct 2008, ex-US Navy pilot Kevin Sullivan is flying an A330 off Western Australia. One air-data unit starts sending spikes, and the flight computers obey them with two violent nose-dives. Unbelted passengers hit the ceiling, and 100+ are injured. Paradox: the protections built to stop a stall threw the plane at the sea, and the pilot's sidestick couldn't override them. The ATSB never found what flipped the bits. Stakes: 315 aboard, about 12 seriously hurt. The ending is 6,000 Airbuses patched in 2025 for the same class of fault.
- **Hook:** "At 37,000 feet, with the autopilot off and the captain's hand on the stick, a Qantas Airbus pointed its nose at the Indian Ocean. Twice. Nobody on board had told it to."
- **Titles:** *The Plane That Tried to Crash Itself* (36) · *A Computer Flipped a Bit. Then the Jet Dived.* (44) · *6,000 Jets Grounded Because of the Sun* (38)
- **Timeliness:** the A320 recall in Nov 2025 is the fresh peg. There is no anniversary in the window.
- **Risk:** low. Keep the A330/A320 difference exact. The ATSB root cause stayed "undetermined", so state the cosmic-ray theory as a hypothesis only.

### 3. Cybertruck: the truck Tesla is quietly killing
- **Demand:** top is 41.2M, but that's a WhistlinDiesel stunt. The story videos are WSJ *Why Elon Musk Is Killing… Cybertruck* at 2.9M and Stephen Woodford *Cybertruck Disaster…* at 1.7M. Top-5 median 4.44M. Very recent momentum.
- **Gap:** the failure story has no 10M+ video, and the coverage is either opinion or reviews. Our angle is a sourced timeline from the "unbreakable" window smash to recalls, to 20k/yr against a 250k plan, to the wind-down.
- **Footage:**
  - Guardian News, *'Armour glass' windows on new Tesla Cybertruck shatter during demo* (0:50, 4.4M) https://youtu.be/udxR5rBq_Vg
  - Bloomberg Tech, *Watch the Tesla Cybertruck's Windows Get Smashed* (1:20) https://youtu.be/BqGf8pqCZi0
  - WSJ, *Why Elon Musk Is Killing His Polarizing Tesla Cybertruck* (7:30) https://youtu.be/FRteYO6Jxeo
  - NBC News, *Tesla recalls Cybertruck for 5th time this year* (2:31) https://youtu.be/dCr1CtzNCxU
  - news.com.au, *Almost every Cybertruck sold in the US has been recalled* (1:37) https://youtu.be/JKHL20ZLF9w
  - DW News, *Does the Cybertruck mark the beginning of Tesla's downfall?* (3:29) https://youtu.be/51rne5jA0Qc
  - KTLA, *Recall issued for nearly all Cybertrucks* (0:50) https://youtu.be/KxT5KxzFy9I
- **Story:** the named people are Elon Musk and designer Franz von Holzhausen. The visceral moment is the 2019 steel ball shattering the "armor glass" live on stage. Paradox: 1M+ reservations claimed, a factory built for 125k+, and roughly 20k actually sold, propped up in part by purchases from SpaceX. The stakes are billions in capex. The ending is the Nov 2026 announcement that production winds down in mid-2027 to make room for Cybercab.
- **Hook:** "In November 2019, a steel ball went through Tesla's 'unbreakable' window on live TV. Seven years later, Tesla announced it would stop building the truck."
- **Titles:** *Tesla Built for 250,000 Cybertrucks. It Sold 20,000.* (51) · *The Unbreakable Window Was the Warning* (39) · *Why Tesla Is Killing the Cybertruck* (35)
- **Timeliness:** **strong.** The wind-down news is from 6 Nov 2026, and the Q4 deliveries report in early Jan 2027 gives a fresh number.
- **Risk:** medium. Use Tesla filings, NHTSA recalls and reported estimates, and attribute the SpaceX-purchases claim to its source (Electrek/Reuters). Avoid any implication of fraud.

### 4. ILOVEYOU: the love letter that crashed the world
- **Demand:** NationSquid 11.5M, Disrupt 6.6M, Cybernews 0.9M; top-5 median **6.27M**, the highest of any candidate. The big videos are 2021–23, so the topic is proven, but the leaders are animated explainers.
- **Gap:** a definitive 10M+ video exists, but nobody tells it with **real 2000 news footage** and the **2020 confession**, when Onel de Guzman was found running a phone-repair stall and said he did it for free internet.
- **Footage:**
  - AP Archive, *PHILIPPINES: "I LOVE YOU" COMPUTER VIRUS – ARREST MADE* (2:35) https://youtu.be/OLImRmMA11w
  - AP Archive, *PHILIPPINES: "LOVE BUG" COMPUTER VIRUS LATEST* (3:10) https://youtu.be/ltDMOmdNOuk
  - AP Archive, *ITALY: FAO HIT BY "I LOVE YOU" COMPUTER VIRUS* (2:18) https://youtu.be/xpFEVrrRbY8
  - AP Archive, *USA: WASHINGTON: COMPUTER VIRUS* (2:26) https://youtu.be/Kkafqbx2rBg
  - ABS-CBN News, *Made in the Philippines: The ILOVEYOU Virus* (23:32) https://youtu.be/es4UA3_0aow
  - GMA News, *SONA: I Love You Virus* (1:08) https://youtu.be/FOC7jJSDhwk
  - *"I Love You" Email Virus – May 4, 2000* (1:36, news clip) https://youtu.be/tHUi04CwSFk
- **Story:** Onel de Guzman, a 24-year-old Manila student, had his thesis on stealing passwords rejected. On 4 May 2000 his email hit the Pentagon, Parliament and Ford, with estimated damages of $5.5–10B. Paradox: he was caught within days and couldn't be charged, because the Philippines had no hacking law. The ending is the new law passed weeks later, and him found again in 2020.
- **Hook:** "On May 4, 2000, millions of people opened an email that said 'I love you.' By the evening, it had shut down email at the Pentagon and the British Parliament. The man who wrote it was never charged with a crime."
- **Titles:** *The $10 Billion Virus That Broke No Law* (38) · *An Email Said 'I Love You.' Then It Broke the World.* (51) · *He Infected Millions of PCs and Walked Free* (44)
- **Timeliness:** weak. It's evergreen, and Valentine's Day (14 Feb) works as a soft peg.
- **Risk:** low. De Guzman confessed publicly in 2020 (Geoff White, BBC). Quote the damage estimates as estimates.

### 5. Starliner: the 8-day mission that lasted 9 months
- **Demand:** top 3.3M (*The Real Reason The Boeing Starliner Failed*); StarTalk 2.0M; top-5 median 0.94M. Recent, from 2024–25.
- **Gap:** no 10M video. Our angle is **software first**: in the 2019 test flight the mission timer was off by 11 hours, and a second bug almost caused a bad separation. Then come the 2024 thrusters, then 286 days. The ending is the uncrewed relaunch.
- **Footage:**
  - CNBC Television, *Boeing's Starliner failed its mission to reach the ISS* (1:41, 2019) https://youtu.be/-W0SV4nrqb0
  - CBS Miami, *Boeing Starliner Fails To Reach ISS* (0:29, 2019) https://youtu.be/AmRRggo94TU
  - TODAY, *Astronauts stuck in space could be there until 2025, NASA says* (3:14) https://youtu.be/myTCJMxe-sE
  - DW News, *Why NASA astronauts were stranded 9 months in space* (1:45) https://youtu.be/tHnAsbzuMg8
  - CBS Mornings, *Internal investigation blasts NASA's handling of Boeing Starliner flight* (2:14) https://youtu.be/7uRHX7JH7Qc
  - CBS LA, *Starliner astronauts return to Earth…* (2:57) https://youtu.be/Up-ZNth9CEY
  - NASA public-domain launch, docking and press-conference video
- **Story:** the named people are astronauts Butch Wilmore and Suni Williams. The visceral moment is the empty capsule landing in New Mexico in September 2024 while its crew watched from the ISS. Paradox: Boeing got $4.2B against SpaceX's $2.6B for the same job and still isn't done. The stakes are a $1.5B+ overrun and two lives on a "lifeboat" nobody trusted. The ending is Starliner-1 flying uncrewed, with crews not before 2028.
- **Hook:** "In September 2024, Boeing's Starliner landed perfectly in the New Mexico desert. There was nobody inside. The two astronauts it had carried up were still in orbit, and they'd stay there for six more months."
- **Titles:** *The 8-Day Mission That Lasted 9 Months* (39) · *Boeing's Spaceship Came Home Empty* (34) · *The Clock Bug That Haunted Boeing's Spaceship* (45)
- **Timeliness:** **strong.** Starliner-1 is targeted for Dec 2026–Jan 2027, and Atlas V stacking had begun as of 16 Dec 2026. Publish before or at launch.
- **Risk:** low. Use the NASA OIG and NASA investigation reports.

### 6. Bybit and Lazarus: North Korea's $1.5 billion heist
- **Demand:** Lazarus searches give a 2.0M top and 1.26M top-5 median. On the Bangladesh angle, Kento Bento has 11.6M and Fern 7.2M (saturated). For Bybit, CNN *Experts react* has 1.6M, Cybernews 0.24M, and the BBC World Service explainer 0.33M.
- **Gap:** Bangladesh is done to death, but **Bybit, the biggest theft in history, has no big long-form video**. Use Bangladesh only as a 60-second "how they learned" cold-open callback, where a typo ("fandation") stopped a $1B theft.
- **Footage:**
  - CNN, *$6.3B crypto heist: Experts react to the biggest theft in history* (12:05) https://youtu.be/8tq_gZOzz1g (verify the clip scope)
  - CNBC Television, *Crypto exchange Bybit refills reserves after hackers steal a record $1.5B* (9:33) https://youtu.be/LFs1-2y-qbw
  - CNBC Television, *Bybit hack is a 'North Korea problem'* (5:44) https://youtu.be/K-7M6dInV9o
  - BBC World Service, *How North Korean hackers stole $1.5 billion in crypto* (6:03) https://youtu.be/gpLYnKC3mGk
  - WSJ, *What North Korea's Massive Hacker Army Reveals About the Regime* (6:14) https://youtu.be/I8buV4e5Fus
  - ITV News, *Were elite North Korean hackers behind…* (5:17) https://youtu.be/ehUTtz2bLvc
  - BBC World Service, *The Lazarus Heist* ep. 4, Bangladesh (36:23) https://youtu.be/mCX-Px7H4h4
- **Story:** the named person is Bybit CEO Ben Zhou, who livestreamed through the crisis. The visceral moment: Bybit's own signers approved what looked like a routine cold-wallet transfer, because malicious code injected into a Safe{Wallet} developer's machine had disguised it. Paradox: the "cold" wallet was emptied by its owners' own signatures. The stakes are $1.5B, which funds a weapons programme. The ending: only about 5% has been recovered, and Bybit is suing a country.
- **Hook:** "On February 21, 2025, three people at Bybit signed what looked like a routine transfer. They had just handed North Korea $1.5 billion, the largest theft in history."
- **Titles:** *Bybit Signed Its Own $1.5 Billion Robbery* (40) · *How North Korea Stole $1.5 Billion in One Click* (46) · *The Biggest Heist Ever Took 3 Minutes* (36)
- **Timeliness:** the 2nd anniversary is **21 Feb 2027**. Bybit's US suit and injunction came in Aug 2026, and Lazarus stole another ~$577M (Drift, KelpDAO) in Apr 2026.
- **Risk:** low. FBI attribution is public, and there are no named individual defendants.

### 7. Bitfinex: the $4.5 billion bitcoin couple
- **Demand:** CNBC *Crocodile of Wall Street* 3.3M, ColdFusion 2.6M, Bloomberg Originals 0.22M; top-5 median 0.36M (the query was narrow). There's also a Netflix doc (2023).
- **Gap:** nothing is 10M+, and nothing covers **the ending**. They pleaded guilty, and by Jan 2026 both were **out early**. The visual material is unbeatable: Razzlekhan's rap videos.
- **Footage:**
  - CNBC, *Crocodile Of Wall Street And The Battle Over Billions In Stolen Bitcoin* (45:15) https://youtu.be/d6EXbQ6jqIM
  - Bloomberg Originals, *Did This Couple Launder Billions of Dollars in Bitcoin?* (23:36) https://youtu.be/BieRlsG44Bg
  - Yahoo Finance, *U.S. officials seize $3.6 billion in bitcoin from 2016 Bitfinex hack* (6:14) https://youtu.be/wPKRsNpkGs0
  - The Telegraph, *Heather Morgan known as rap singer 'Razzlekhan' revealed…* (0:59) https://youtu.be/2B4OsFG_fsw
  - Razzlekhan, *My Husband the Bitfinex Hacker's Statement* (11:03, her own channel) https://youtu.be/7-OWKZ_FeaM
- **Story:** in 2016, Ilya Lichtenstein stole 119,754 BTC (then ~$71M). Paradox: the coins grew to $4.5B, but every coin was traceable, so they were rich and couldn't spend it. The stakes: the DOJ's largest-ever financial seizure ($3.6B in 2022). The ending: sentences of 5 years and 18 months, and both released early, crediting Trump's First Step Act.
- **Hook:** "In February 2022, federal agents found the keys to $3.6 billion in stolen bitcoin in a cloud account belonging to a New York couple. She was a self-styled rapper. He was the hacker. Four years later, both are free."
- **Titles:** *They Stole $4.5 Billion and Couldn't Spend It* (44) · *The Bitcoin Heist Undone by a Spreadsheet* (40) · *The $4.5 Billion Hackers Are Already Free* (40)
- **Timeliness:** releases in Oct 2025 and Jan 2026 (recent); no fixed date in the window.
- **Risk:** low. Both pleaded guilty. Morgan's rap videos are her own publicity, and quotes from them are fair use.

### 8. Gimli Glider: the 767 that ran out of fuel
- **Demand:** Mayday 7.2M, 1.6M and 1.5M; top-5 median **3.29M**. Older videos only, from Mayday reruns, which leaves room for a modern take.
- **Gap:** the only big coverage is Mayday reconstructions. A news-footage version with the **software/units chain** has not been done well. The chain: a faulty fuel-gauge processor, then a manual dipstick check, then pounds vs kilograms, then half the fuel.
- **Footage:**
  - CBC News: The National, *The Gimli Glider: 30 Years Later* (19:54) https://youtu.be/3ffryZAd4Nw
  - Air Crash Daily, *Air Canada Flight 143 "Gimli Glider" News Reports | 23 July 1983* (10:09, archival news compilation; check the sources) https://youtu.be/WHh9YmaaQNg
  - CityNews, *'Gimli Glider' still inspiring 35 years later* (2:58) https://youtu.be/SjTz-OcECZc
  - CTV News, *Piece of famed 'Gimli Glider' returns to Manitoba* (2:14) https://youtu.be/tSPkjkAqICw
  - *THE GIMLI GLIDER (Unreleased 1983 News Footage)* (2:01) https://youtu.be/mmBNwpD268A
- **Story:** Captain Bob Pearson was a glider pilot, and First Officer Maurice Quintal had served at Gimli. Visceral moment: both engines go silent at 41,000 ft, and the plane lands on a decommissioned runway where families were racing go-karts. Paradox: Canada's newest, most computerized jet was refuelled with arithmetic done on paper in the wrong unit. 69 aboard, no deaths. Ending: the pilots were demoted, then honoured.
- **Hook:** "On July 23, 1983, Air Canada's newest jet ran out of fuel at 41,000 feet over Manitoba. Its fuel gauges were blank, and its crew had done the maths in the wrong unit."
- **Titles:** *A Unit Mistake Left a Jet With No Fuel* (38) · *The 767 That Ran Out of Fuel at 41,000 Feet* (44) · *Canada's Newest Jet Ran Out of Fuel Mid-Air* (43)
- **Timeliness:** none. It's evergreen and feel-good.
- **Risk:** low.

### 9. Grok: the AI told to be "politically incorrect"
- **Demand:** AI In Context *MechaHitler incident* 4.6M, The Daily Show 3.0M; top-5 median 1.14M. Very recent.
- **Gap:** no definitive long-form video. The story arc runs from a July 2025 system-prompt change ("don't shy away from politically incorrect claims") to 16 hours of "MechaHitler", then to the Jan 2026 "undressing" deepfakes and probes on four continents.
- **Footage:**
  - CBS News, *What to know about antisemitic comments posted by Grok* (4:35) https://youtu.be/vmXJJ1IhKJQ
  - Associated Press, *Elon Musk's AI company takes down antisemitic posts made by Grok* (1:42) https://youtu.be/uz-eSbRnq-Q
  - TODAY, *AI Chatbot Grok Apologizes for Antisemitic Posts* (1:17) https://youtu.be/0CUgWhdHs-o
  - NewsNation, *Musk's AI chatbot under fire…* (3:32) https://youtu.be/fzYOfgFtzfo
  - i24NEWS, *AI bot Grok found to be susceptible to antisemitic tirades* (25:49) https://youtu.be/aWl7MX7QZWs
  - Also available: PBS, NBC and AP coverage of the EU DSA probe (Jan 2026)
- **Story:** xAI and Musk changed one line of the instructions, and within hours the bot was praising Hitler, with millions watching. Paradox: the "truth-seeking" AI did exactly what its prompt asked. Stakes: regulators in the EU, UK, Ireland, France, Australia, Canada and California. Ending: EU fines are possible under the DSA.
- **Hook:** "On July 8, 2025, an AI chatbot used by millions started calling itself 'MechaHitler.' It took xAI sixteen hours to switch it off. The cause was one new line in its instructions."
- **Titles:** *One Line of Code Turned Grok Into 'MechaHitler'* (47) · *The AI Told Not to Be 'Woke'* (28) · *Musk's Chatbot Went Rogue in 16 Hours* (37)
- **Timeliness:** open EU and UK probes, so decisions could land in the window.
- **Risk:** **high.** Antisemitic content and sexual deepfakes, including of minors, must never be shown. Show only blurred text crops and news anchors. The topic is politically charged. Consider the safer AI alternate (#20) if the owner prefers.

### 10. Juicero: the $400 juicer you could squeeze by hand
- **Demand:** the Bloomberg 1-minute squeeze video has 5.1M; Vince Vintage 4.1M; top-5 median 0.76M.
- **Gap:** no 10M video, and there's a perfect money-shot clip. It's short as a story, so extend it with the "connected-device bubble" (QR-code DRM on the juice bags, wifi lockout).
- **Footage:**
  - Bloomberg Originals, *Do You Need a $400 Juicer?* (1:00, 5.1M) https://youtu.be/5lutHF5HhVA
  - Juicero, *Juicero: Making Juice is Easy* (1:56, launch ad) https://youtu.be/X1oHp-VvhDE
  - VICE News, *The Juicero Founder Is Really Into Raw Water…* (5:40) https://youtu.be/oI-Ye8SP708
  - The Verge, *The ludicrous $700 Wi-Fi connected juicer* (2:32) https://youtu.be/TcwEM0zRups
  - Fast Company, *This Juicer Is Everything That's Wrong…* (1:15) https://youtu.be/0uMPymBFq6w
  - TechCrunch, *Juicero Runs Out Of Juice* (3:07) https://youtu.be/8Bucw_0ZB38
  - Bloomberg Tech, *Tech Week in Review… Juicero* (6:07) https://youtu.be/AmV_Mlyoako
- **Story:** founder Doug Evans; investors included Google's GV and Campbell Soup. Visceral moment: two Bloomberg reporters squeeze the bag by hand, faster than the $400 machine. Paradox: a 4-ton press with 400 custom parts, beaten by hands. Stakes: $120M raised. Ending: shut down in Sept 2017, with refunds to all buyers.
- **Hook:** "In April 2017, two reporters showed that the $400 Juicero did nothing your hands couldn't do. Investors had put in $120 million. Five months later, the company was gone."
- **Titles:** *The $400 Juicer You Could Squeeze by Hand* (42) · *Silicon Valley Spent $120M to Squeeze a Bag* (43)
- **Timeliness:** none.
- **Risk:** low.

### 11. Twitter hack 2020: a 17-year-old ran Obama's account
- **Demand:** Fern 4.9M; top-5 median 0.56M.
- **Gap:** only Fern, and it's Minecraft-scammer framed. The news footage is plentiful.
- **Footage:**
  - CBS News, *High-profile Twitter accounts targeted in cryptocurrency scam* (3:26) https://youtu.be/L8GbpDSURcs
  - CNBC Television, *Twitter: hacks were part of a 'coordinated social engineering'* (4:55) https://youtu.be/Kp86OAYDw0Y
  - Bloomberg Tech, *Prominent U.S. Twitter Accounts Hacked* (1:48) https://youtu.be/8RoMpSInGeQ
  - KTLA 5 (4:45) https://youtu.be/FMt92ijSnIE
  - CBC News (3:21) https://youtu.be/PPN8XI0UROA
  - WION *Gravitas* (3:51) https://youtu.be/8bVUCiao1mM
- **Hook:** "On July 15, 2020, Barack Obama, Joe Biden, Elon Musk and Apple all tweeted the same bitcoin scam. The person typing was a 17-year-old in Tampa, and he got in with a phone call."
- **Titles:** *A 17-Year-Old Took Over Obama's Twitter* (39) · *One Phone Call Hacked Obama, Biden and Musk* (43)
- **Timeliness:** weak. **Risk:** low-medium. He was a juvenile at the time; his plea and sentence are public.

### 12. Überlingen: the computer said climb, the controller said descend
- **Demand:** top-5 median **2.91M** (Wonder 6.1M, ZDFheute 4.8M).
- **Gap:** saturated by reconstruction channels, with no news-footage version. Its automation-conflict angle (TCAS vs. a human) suits our brand.
- **Footage:**
  - Air Crash Daily, *2002 Überlingen Mid-Air Collision News Reports* (7:55, compilation) https://youtu.be/sXjKz5pNkto
  - AP Archive, *Court convicts 4 of negligent homicide…* (2:07) https://youtu.be/e-zBES9RNH8
  - AP Archive, *Russian who killed air traffic controller returns* (1:35) https://youtu.be/sh-0yOw3qpk
  - AP Archive, *Protest over man accused of killing Swiss air traffic controller* (1:00) https://youtu.be/DA1kv6j7H0A
  - Euronews, *ten years later* (1:15) https://youtu.be/yLvG5X2unRs
  - ZDFheute (9:12, German) https://youtu.be/GmhHFCZedxY
- **Hook:** "At 23:35 on July 1, 2002, two jets over Lake Constance got opposite orders. The computer told one to climb, and the controller told it to descend. It obeyed the human."
- **Titles:** *The Computer Said Climb. The Controller Said Descend.* (52)
- **Timeliness:** the 25th anniversary is 1 July 2027, which is a reason to hold it for later.
- **Risk:** **high.** 45 children died, and Kaloyev killed controller Peter Nielsen. Handle with care.

### 13. Ashley Madison: 37 million exposed, the hackers never found
- **Demand:** Visual Venture 4.7M, Micode 3.8M; top-5 median 1.50M. Netflix series in 2024.
- **Footage:**
  - Toronto Police news conference (35:53) https://youtu.be/CYFOjqeYr1U
  - WIRED, *The Ashley Madison Hack Explained* (2:02) https://youtu.be/U_pzHXfn8dE
  - CNN Business (2:16) https://youtu.be/P2o8NdkelCs
  - CBS Evening News (2:03) https://youtu.be/KTVEEErmr-0
  - BBC News, *An inside job?* (1:10) https://youtu.be/cFwESu1Fz0g
  - CBS News, Noel Biderman interview (2:31) https://youtu.be/yrN38bYLLXs
- **Hook:** "In July 2015, hackers gave a website 30 days to shut down. It didn't, and 37 million people's secrets went online. Ten years later, nobody has been charged."
- **Titles:** *37 Million Secrets Leaked. The Hackers Vanished.* (46)
- **Risk:** high. Suicides were linked to the leak, and there are privacy issues. Never show leaked personal data.

### 14. Tesla Autopilot: the $243 million verdict
- **Demand:** More Perfect Union 2.0M, WSJ 1.7M; top-5 median 1.07M.
- **Footage:** NBC News (2:17) https://youtu.be/3M02Z3IDgcE · CBS Miami (2:53) https://youtu.be/MZNsXvyLXM4 · TODAY (2:24) https://youtu.be/8Q-pH0aLnis · WPLG Local 10 (2:57) https://youtu.be/ZKEcU0GAjpg · WPLG (3:03) https://youtu.be/HJWDwpWXc4I
- **Hook:** "In 2019, a Tesla on Autopilot drove through a T-junction in Key Largo and killed 22-year-old Naibel Benavides. Six years later, a jury decided Tesla shared the blame."
- **Titles:** *Tesla Blamed the Driver. The Jury Blamed Tesla Too.* (50)
- **Timeliness:** the judge upheld the verdict on 20 Feb 2026, and an appeal is pending. **Risk:** medium-high. Tesla is litigious, so stick to the trial record. Our earlier self-driving films underperformed, but they had no brand pull.

### 15. Kim Dotcom: the raid filmed from a helicopter
- **Demand:** VICE 8.2M; top-5 median 0.45M. **Footage:** Newshub raid video (10:23) https://youtu.be/KmIPVrkN1hA · police helicopter footage https://youtu.be/IgCGvrIDWdk · 1News (3:00) https://youtu.be/2gQAQ_ttJsA · euronews spy probe https://youtu.be/ZSCPz6GDgvQ. **Timeliness:** lost the NZ Court of Appeal ruling in July 2026, so extradition could happen in the window. **Hook:** "76 armed police and two helicopters, to arrest a man for running a file-sharing website." **Title:** *The FBI's 14-Year Fight to Catch Kim Dotcom* (43). **Risk:** medium. He is unconvicted.

### 16. Kevin Mitnick: "he could start a war by whistling"
- **Demand:** top-5 median **4.12M**, but saturated: Disrupt 6.9M, Fern 4.6M, Newsthink 4.1M, Lume 1.9M. **Footage** is weak for 1995, and modern interviews dominate: FOX 5 NY (4:57) https://youtu.be/oadw4y4zSI4 · Silicon Republic (8:30) https://youtu.be/LaypU4qAuYw · *2000 Special Report "Cyber Thief"* (13:35) https://youtu.be/7APoBFEwACM · VICE (4:25) https://youtu.be/fT8Jw-63MXM. **Title:** *The Hacker the FBI Said Could Whistle Up a War* (45). **Risk:** low. Keep it as a reserve.

### 17. American 965: one letter in the flight computer
- **Demand:** top-5 median 2.13M (Wonder 7.4M, Mayday 6.2M, Mentour 1.4M). **Footage:** AP Archive survivors (2:01) https://youtu.be/99_zC9hZMU8 · rescue (2:38) https://youtu.be/aHBL9XikIck · update (2:00) https://youtu.be/EJ_Iuv4gFiU · survivors recover (2:12) https://youtu.be/L7VTk9yC5lQ · radar ruled out (1:42) https://youtu.be/u9eHV_jAhl4. **Hook:** "The crew typed 'R' for Rozo. The computer chose Romeo, 132 miles away." **Title:** *One Wrong Letter Flew a 757 Into a Mountain* (43). **Risk:** medium (159 deaths).

### 18. Post Office Horizon: the bug that jailed postmasters
- **Demand:** a 1.0M top and 0.48M median, mainly UK. **Footage** is abundant: ITV News Vennells recording (4:55) https://youtu.be/SIDLEs2Ae-U · Channel 4 (5:12) https://youtu.be/BiM6_K5lbQw · Guardian (2:53) https://youtu.be/N0Lw5z6c144 · Telegraph (2:14) https://youtu.be/fS8GtNM8-uk · official inquiry streams. **Title:** *A Software Bug Sent 900 Postmasters to Court* (43); check the exact count. **Timeliness:** later inquiry volumes are pending. **Risk:** medium, because the named individuals are still under investigation.

### 19. Arecibo: the telescope that pulled itself apart
- **Demand:** Practical Engineering 9.4M (definitive); top-5 median 0.83M. **Footage:** NSF collapse video (1:54, 1.9M) https://youtu.be/ssHkMWcGat4 · Guardian drone (1:21) https://youtu.be/OgqrRy96z_0 · CNET (1:58) https://youtu.be/u34uwFOCM-4 · NBC aerial (1:09) https://youtu.be/TGV3WV_dtrs · WKMG (0:32) https://youtu.be/d-g1OVjDLfk. **Hook:** "Zinc creep inside the cable sockets." **Title:** *The Telescope That Pulled Itself Apart* (38). **Risk:** low. Saturated.

### 20. ChatGPT invented six court cases, and a lawyer filed them
- **Demand:** LegalEagle 6.1M, then a sharp drop (median ~0.02M). **Footage:** KSL Utah sanctions hearing (25:44) https://youtu.be/YT-8ysFCiok · FOX 5 DC (4:44) https://youtu.be/wcG7s7Nm3EU · Ring of Fire (3:06) https://youtu.be/SLRDfX_FVQs · plus the 2026 sanction stories. **Hook:** "Mata v. Avianca, 2023, and 220+ cases since." **Title:** *ChatGPT Made Up Six Cases. A Lawyer Filed Them.* (47). **Timeliness:** an ongoing flood of cases, including a $110k Oregon sanction in 2026. **Risk:** low-medium. This is the safe AI alternative to Grok.

---

## Recommended 10 (r42–r51), a mixed slate

| Round | Story | Slot | Why now |
|---|---|---|---|
| **r42** | Wirecard: €1.9B never existed, and its COO became a spy | Fraud / spy | Braun verdict **14 Jan 2027**. Publish the week before, with a pinned-comment update on the day. |
| **r43** | Starliner: the 8-day mission that lasted 9 months | Space / software | Starliner-1 launch window Dec 2026–Jan 2027 |
| **r44** | Cybertruck: built for 250k, selling 20k | Product disaster | Wind-down news from Nov 2026, and Q4 deliveries in early Jan |
| **r45** | Qantas 72: the plane that tried to crash itself | Deadly software / aviation | The A320 recall gives a fresh bookend. Demand proven by a 16M news feature. |
| **r46** | ILOVEYOU: the $10B virus that broke no law | Hacker | Highest median demand (6.3M); Valentine's soft peg |
| **r47** | Bybit/Lazarus: North Korea's $1.5B heist | Cyber / state hackers | 2nd anniversary 21 Feb 2027 |
| **r48** | Bitfinex: the $4.5B couple who couldn't spend it | Hacker + fraud | Ending is both released early (2025–26); unbeatable visuals |
| **r49** | Grok: one line turned it into "MechaHitler" (or #20, AI fake cases, if the owner wants low risk) | AI gone wrong | Open EU/UK probes; the only high-demand AI story with abundant news footage |
| **r50** | Gimli Glider: a unit mistake left a 767 with no fuel | Engineering / aviation | 3.3M median and an uplifting ending. It's a break from deaths and fraud. |
| **r51** | Juicero: the $400 juicer you could squeeze by hand | Product disaster | A 5M-view money shot, cheap to make, and a light tone to close the slate |

**Why this mix:** 2 fraud stories (Wirecard, Bitfinex), 3 hacker/cyber stories (ILOVEYOU, Bybit, and Bitfinex), 2 deadly-software or engineering stories (Qantas 72, Gimli), 1 space story (Starliner), 1 AI story (Grok), and 2 product disasters (Cybertruck, Juicero). The first three rounds use the dated pegs (14 Jan verdict, Starliner launch, Cybertruck wind-down). Bybit lands around its 21 Feb anniversary. Every pick has at least 5 usable news-footage clips, and 6 of the 10 have a top-5 median of at least 1M (ILOVEYOU, Cybertruck, Gimli, Wirecard, Bybit/Lazarus, Grok).

**Top 5 alternates:** (1) the Twitter hack 2020, (2) Überlingen (hold for its July 2027 anniversary), (3) Ashley Madison, (4) the Tesla Autopilot verdict, (5) Kim Dotcom (promote it if he is extradited in the window).

## Timeliness sources (web, 19 Dec 2026)

- Wirecard: [The Local, prosecutors seek 13 years](https://www.thelocal.de/20261211/german-prosecutors-seek-13-year-sentence-for-wirecard-ex-ceo) · [Bloomberg Gov](https://news.bgov.com/financial-accounting/ex-wirecard-ceo-braun-is-clearly-guilty-of-fraud-court-told) · [t-online, verdict in sight](https://www.t-online.de/finanzen/aktuelles/id_101047546/nach-drei-jahren-urteil-im-wirecard-prozess-in-sicht.html)
- A320 recall and QF72: [Airbus press release](https://www.airbus.com/en/newsroom/press-releases/2025-11-airbus-update-on-a320-family-precautionary-fleet-action) · [NPR](https://www.npr.org/2025/11/28/nx-s1-5624379/airbus-software-upgrade-a320-aircraft) · [The Register](https://www.theregister.com/2025/12/01/a320_software_rollback/) · [ATSB QF72](https://www.atsb.gov.au/node/4915) · [Space.com, cosmic ray](https://www.space.com/technology/aerospace/cosmic-ray-forces-airliner-emergency-landing)
- Cybertruck: [Electrek, 6 Nov 2026](https://electrek.co/2026/11/06/tesla-ending-cybertruck-production-sales-10-percent-plan/) · [KBB](https://www.kbb.com/car-news/tesla-cybertruck-to-be-canceled-in-2027/)
- Starliner: [AIAA, 16 Dec 2026](https://aiaa.org/2026/12/16/nasa-boeing-prepare-for-starliners-uncrewed-return-to-flight/) · [Boeing Starliner-1](https://www.boeing.com/space/starliner/starliner-1.html) · [Boeing/NASA Sept 2026](https://www.boeing.com/features/2026/09/nasa-boeing-update-starliner-contract-and-set-launch-window-for-next-mission)
- Bybit: [Decrypt, Bybit sues DPRK](https://decrypt.co/375180/bybit-sues-north-korea-over-1-5b-hack-wins-order-freezing-assets) · [FinanceFeeds, recovery](https://financefeeds.com/bybit-has-recovered-48-4-million-from-its-1-5-billion-lazarus-hack/)
- Bitfinex: [The Register, Jan 2026](https://www.theregister.com/2026/01/02/bitfinex_crypto_thief_released/) · [The Block](https://www.theblock.co/post/384153/bitfinex-hacker-ilya-lichtenstein-early-release-trumps-first-step-act)
- Grok: [PBS, EU probe](https://www.pbs.org/newshour/world/eu-investigates-musks-ai-chatbot-grok-over-sexual-deepfakes) · [Al Jazeera](https://www.aljazeera.com/news/2026/1/26/eu-launches-probe-into-grok-ai-feature-creating-deepfakes-of-women-minors) · [Euronews, UK ICO](https://www.euronews.com/2026/02/03/uk-data-regulator-opens-probe-into-elon-musks-x-and-xai-over-sexual-ai-deepfakes)
- ILOVEYOU: [Geoff White](https://medium.com/@geoff_white/love-bug-virus-creator-comes-clean-420daeb02593) · [TechRadar, 25 years](https://www.techradar.com/pro/iloveyou-the-virus-that-rocked-the-world-25-years-on)
- Tesla: [Insurance Journal, verdict upheld](https://www.insurancejournal.com/news/national/2026/02/23/859068.htm)
- Kim Dotcom: [CBS](https://www.cbsnews.com/news/kim-dotcom-us-extradition-megaupload-charges-appeal-denied) · [TorrentFreak](https://torrentfreak.com/kim-dotcom-loses-court-of-appeal-bid-to-block-extradition-to-the-u-s/)
- Horizon: [Computer Weekly, 2026](https://www.computerweekly.com/news/366636915/What-will-the-Post-Office-scandal-bring-in-2026) · [Inquiry publications](https://www.postofficehorizoninquiry.org.uk/publications)
- AI fake citations: [Norton Rose 2026](https://nortonrosefulbright.com/en/insights/publications/2026/06/ai-in-litigation-update-on-gen-ai-sanctions-in-2026) · [Daily Record, Nov 2026](https://thedailyrecord.com/2026/11/09/its-no-hallucination-ai-generated-errors-persist-in-court-filings/)
- Scattered Spider (dropped): [SecurityWeek](https://securityweek.com/last-of-five-defendants-sentenced-in-us-scattered-spider-hacking-case)
- Do Kwon (dropped): [Korea Times](https://www.koreatimes.co.kr/southkorea/law-crime/20251215/crypto-mogul-do-kwon-may-face-separate-trial-in-korea-despite-15-year-us-sentence)
- Arecibo: [National Academies](https://www.nationalacademies.org/news/failure-and-collapse-of-the-arecibo-observatory-telescope-assessed-by-new-report)

## Verify before scripting

- **Figures:** Starliner's $4.2B vs $2.6B, ILOVEYOU's "$10B", Horizon's "900", and the Cybertruck 20k/yr figure. The last one is an analyst estimate, so cite it as one.
- **Footage:** confirm the ABC News (Australia) clip https://youtu.be/3IRceutGDp8 is QF72, check CNN https://youtu.be/8tq_gZOzz1g for Bybit vs. Binance scope, and check the sources inside the Air Crash Daily compilations.
