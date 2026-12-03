// How each confirmed row of the check report is worded on /find-a-line. Rules: no opening hours, languages, keywords or menu choices (the check
// matches numbers only); no number the check did not match whole; notes only narrow what a line is (who it is for, or that it is not a crisis line).
import type { Curated } from './findLine.mts';

const A = 'resources-us-states-A-M.md', N = 'resources-us-states-N-Z.md', US = 'resources-united-states.md', CA = 'resources-canada.md';
const UK = 'resources-united-kingdom.md', IE = 'resources-ireland.md', AU = 'resources-australia.md', NZ = 'resources-new-zealand.md', OT = 'resources-other-countries.md';

type C = Curated['contacts'];
const call = (n: string, label?: string): C[number] => (label ? ['Call', n, label] : ['Call', n]);
const text = (n: string, label?: string): C[number] => (label ? ['Text', n, label] : ['Text', n]);
const both = (n: string, label?: string): C[number] => (label ? ['Call or text', n, label] : ['Call or text', n]);

const line = (country: string, region: string | undefined, key: string, name: string, contacts: C, note?: string): Curated => ({ key, country, ...(region ? { region } : {}), name, contacts, ...(note ? { note } : {}) });
const us = (file: string, state: string, row: string, name: string, contacts: C, note?: string) => line('US', state, `${file}|${state}: ${row}`, name, contacts, note);
const ca = (province: string, name: string, contacts: C, note?: string) => line('CA', province, `${CA}|${province}`, name, contacts, note);

const KEYWORD = 'You may need to send a keyword: see the source page.';
const MENU = 'You may need to choose a menu option: see the source page.';
const NOT_CRISIS = 'Not a crisis line.';
const PEER = 'Peer support. Not a crisis line.';

export const CURATION: Curated[] = [
  // United States, national
  line('US', undefined, `${US}|988 Suicide & Crisis Lifeline`, '988 Suicide & Crisis Lifeline', [both('988')]),
  line('US', undefined, `${US}|Veterans Crisis Line`, 'Veterans Crisis Line', [call('988'), text('838255'),
    call('+1 844-702-5493', 'Overseas, PACOM'), call('+1 844-702-5495', 'Overseas, EUCOM'), call('+1 855-422-7719', 'Overseas, CENTCOM'),
    call('+1 888-482-6054', 'Overseas, AFRICOM'), call('+1 866-989-9599', 'Overseas, SOUTHCOM')], 'For veterans, service members and those close to them. ' + MENU),
  line('US', undefined, `${US}|Crisis Text Line`, 'Crisis Text Line', [text('741741'), ['WhatsApp', '14437877678']], KEYWORD),

  // United States, states and territories
  us(A, 'Alabama', 'ADMH Peer Support', 'ADMH Peer Support', [call('1-800-832-0952')]),
  us(A, 'Alabama', 'ADMH Mental Illness line', 'ADMH Mental Illness line', [call('1-800-367-0955')], 'Information line. ' + NOT_CRISIS),
  us(A, 'Alabama', 'ADMH Substance Use Disorder line', 'ADMH Substance Use Disorder line', [call('1-844-307-1760')], 'Information line. ' + NOT_CRISIS),
  us(A, 'Arizona', 'Arizona Statewide Crisis Hotline', 'Arizona Statewide Crisis Hotline', [text('44673')], KEYWORD + ' The source page also gives a number to call.'),
  us(A, 'Arkansas', 'Mental Health & Addiction Support Line', 'Mental Health and Addiction Support Line', [call('1-844-763-0198')], 'Helps find providers. ' + NOT_CRISIS),
  us(A, 'Connecticut', '211 (Infoline) crisis, press 1', '211 Infoline, crisis option', [call('211')], MENU),
  us(A, 'Delaware', 'Delaware Hope Line', 'Delaware Hope Line', [call('1-833-946-7333')], 'Support for addiction and emotional distress.'),
  us(A, 'Delaware', 'Crisis Intervention Service', 'Crisis Intervention Service', [call('1-800-652-2929', 'Northern Delaware'), call('1-800-345-6785', 'Southern Delaware')]),
  us(A, 'District of Columbia', 'DBH Access HelpLine', 'DBH Access HelpLine', [call('1-888-793-4357'), ['TTY', '711']]),
  us(A, 'Georgia', 'Georgia Crisis & Access Line (GCAL)', 'Georgia Crisis and Access Line', [call('1-800-715-4225')]),
  us(A, 'Hawaii', "Hawai'i CARES 988 direct line", "Hawai'i CARES", [call('988', 'From an 808 number'), call('808-832-3100', 'From other numbers'), call('800-753-6879', 'From other numbers, toll-free')]),
  us(A, 'Idaho', 'Regional adult crisis centers, 24/7 (adults only)', 'Regional adult crisis centers', [
    call('208-625-4884', 'Northern Idaho'), call('208-669-2729', 'Moscow'), call('208-748-9846', 'Lewiston'), call('208-400-0799', 'Orofino'),
    call('208-402-1044', 'Western Idaho'), call('833-527-4747', 'Southwest Idaho'), call('208-772-7825', 'South Central'), call('208-909-5177', 'Southeast'), call('208-522-0727', 'East Idaho')], 'Adults only.'),
  us(A, 'Illinois', 'Call4Calm Text Line', 'Call4Calm', [text('552020')], 'Emotional support. ' + KEYWORD),
  us(A, 'Iowa', 'Your Life Iowa', 'Your Life Iowa', [call('1-855-581-8111'), text('855-895-8398')]),
  us(A, 'Iowa', 'Iowa Warm Line', 'Iowa Warm Line', [call('844-775-9276')], 'Peer support for emotional distress.'),
  us(A, 'Mississippi', 'DMH Helpline', 'Department of Mental Health Helpline', [call('1-877-210-8513')]),
  us(A, 'Montana', 'Montana Warm Line', 'Montana Warm Line', [call('1-877-688-3377')], NOT_CRISIS),
  us(A, 'Montana', 'Montana Crisis Recovery', 'Montana Crisis Recovery', [call('1-877-503-0833')]),
  us(N, 'Nebraska', 'Nebraska Family Helpline', 'Nebraska Family Helpline', [call('(888) 866-8660')]),
  us(N, 'Nebraska', 'Rural Response Hotline', 'Rural Response Hotline', [call('(800) 464-0258')], 'For farm, ranch and rural callers.'),
  us(N, 'Nevada', 'Crisis Support Services of Nevada', 'Crisis Support Services of Nevada', [call('775-784-8090')]),
  us(N, 'Nevada', "Children's Mobile Crisis Response Team (ages 18 and under)", "Children's Mobile Crisis Response Team", [call('702-486-7865', 'South and rural'), call('775-688-4970', 'North')], 'Ages 18 and under.'),
  us(N, 'Nevada', 'Mobile Outreach Safety Team (ages 18+, Washoe County)', 'Mobile Outreach Safety Team', [call('(775) 334-2677')], 'Washoe County, ages 18 and over.'),
  us(N, 'New Hampshire', 'NH Rapid Response Access Point', 'NH Rapid Response Access Point', [both('833-710-6477')]),
  us(N, 'New Jersey', 'Peer Recovery Warmline', 'Peer Recovery Warmline', [call('877-292-5588')], PEER),
  us(N, 'New Jersey', 'NAMI-NJ HelpLine', 'NAMI-NJ HelpLine', [call('866-626-4664')], 'Peer support, also for families and caregivers.'),
  us(N, 'New Jersey', "NJ Children's System of Care", "Children's System of Care", [call('877-652-7624')], 'For young people and families.'),
  us(N, 'New Jersey', '2NDFlOOR youth helpline', '2NDFLOOR youth helpline', [call('1-888-222-2228')], 'For young people.'),
  us(N, 'New Jersey', 'Cop2Cop', 'Cop2Cop', [call('866-267-2267')], 'For law enforcement and their families.'),
  us(N, 'New Jersey', 'Vet2Vet', 'Vet2Vet', [call('866-838-7654')], 'For veterans.'),
  us(N, 'North Carolina', 'NC Peer Warmline', 'NC Peer Warmline', [call('1-855-733-7762')], 'Peer support.'),
  us(N, 'Ohio', 'Ohio Crisis Text Line (state keyword)', 'Ohio Crisis Text Line', [text('741741')], KEYWORD),
  us(N, 'Ohio', 'Ohio CareLine', 'Ohio CareLine', [call('1-800-720-9616')]),
  us(N, 'Oregon', 'Oregon YouthLine', 'Oregon YouthLine', [call('877-968-8491'), text('839863')], 'For teens. ' + KEYWORD),
  us(N, 'Oregon', 'Oregon Military Helpline', 'Oregon Military Helpline', [call('888-457-4838'), text('839863')], 'For service members and veterans. ' + KEYWORD),
  us(N, 'Oregon', 'Alcohol and Substance Helpline', 'Alcohol and Substance Helpline', [call('800-923-4357')]),
  us(N, 'Oregon', 'Problem Gambling Helpline', 'Problem Gambling Helpline', [call('877-695-4648')]),
  us(N, 'Puerto Rico', 'Línea PAS (Primera Ayuda Psicológica)', 'Línea PAS (Primera Ayuda Psicológica)', [call('1-800-981-0023'), ['Video relay', '787-615-4112']]),
  us(N, 'South Carolina', 'SC Mobile Crisis', 'SC Mobile Crisis', [call('833-364-2274')]),
  us(N, 'South Carolina', 'HOPE4SC crisis text', 'HOPE4SC crisis text', [text('741741')], KEYWORD),
  us(N, 'South Carolina', 'Deaf Services Hotline', 'Deaf Services Hotline', [['Video phone', '803-339-3339']], 'For deaf and hard of hearing people.'),
  us(N, 'Texas', '2-1-1 Texas', '2-1-1 Texas', [both('2-1-1')]),
  us(N, 'Texas', 'LMHA crisis hotlines (examples from the HHSC table)', 'Local mental health authority crisis lines (some areas only)', [
    call('866-970-4770', 'Harris County'), call('866-260-8000', 'Dallas, Ellis, Hunt, Kaufman, Navarro and Rockwall counties'), call('800-316-9241', 'Bexar County'),
    call('210-223-7233', 'Bexar County'), call('512-472-4357', 'Travis County'), call('800-621-1693', 'Anderson and Cherokee counties')], 'The source page lists other areas.'),
  us(N, 'Utah', 'Utah Warm Line', 'Utah Warm Line', [call('801-587-1055')], PEER),
  us(N, 'Utah', 'Utah Sexual Violence Crisis Line', 'Utah Sexual Violence Crisis Line', [call('1-888-421-1100')]),
  us(N, 'Vermont', 'Vermont Crisis Text Line', 'Vermont Crisis Text Line', [text('741741')], KEYWORD),
  us(N, 'Washington', 'Washington Warm Line', 'Washington Warm Line', [call('877-500-9276')], 'Peer support.'),
  us(N, 'Washington', 'Crisis Connections 24-hour crisis line', 'Crisis Connections crisis line', [call('866-427-4747')], 'The source page may serve only part of the state.'),
  us(N, 'Washington', 'Teen Link', 'Teen Link', [both('866-833-6546')], 'Peer line for teens.'),
  us(N, 'West Virginia', 'Help4WV', 'Help4WV', [both('1-844-435-7498')], 'Addiction or mental health concerns.'),
  us(N, 'West Virginia', '1-800-GAMBLER', '1-800-GAMBLER', [call('1-800-426-2537')], 'Gambling helpline.'),
  us(N, 'Wisconsin', 'UpliftWI', 'UpliftWI', [call('534-202-5438')], PEER),
  us(N, 'Wyoming', 'Wyoming LifeLine (988 center)', 'Wyoming LifeLine', [call('307-527-1113')]),
  us(N, 'Wyoming', 'Central Wyoming Counseling Center Lifeline (988 center)', 'Central Wyoming Counseling Center Lifeline', [call('307-237-9583')]),
  us(N, 'Wyoming', 'WYO Text Line', 'WYO Text Line', [text('741741')], KEYWORD),
  us(N, 'Wyoming', 'Wyoming 211', 'Wyoming 211', [call('211'), text('898211')], 'Referral to services. ' + NOT_CRISIS + ' ' + KEYWORD),
  us(N, 'Wyoming', 'AgriStress Helpline', 'AgriStress Helpline', [both('1-833-897-2474')], 'For the farming community.'),
  us(N, 'Northern Mariana Islands', 'CHCC 988 Program', 'CHCC 988 Program', [call('1 (670) 234-8950')]),

  // Canada
  line('CA', undefined, `${CA}|9-8-8 Suicide Crisis Helpline`, '9-8-8 Suicide Crisis Helpline', [both('9-8-8')]),
  line('CA', undefined, `${CA}|Kids Help Phone`, 'Kids Help Phone', [call('1-800-668-6868'), text('686868')], 'For young people. ' + KEYWORD),
  line('CA', undefined, `${CA}|Hope for Wellness Help Line (First Nations, Inuit, Métis)`, 'Hope for Wellness Help Line', [call('1-855-242-3310')], 'For First Nations, Inuit and Métis people.'),
  line('CA', undefined, `${CA}|National Indian Residential School Crisis Line`, 'National Indian Residential School Crisis Line', [call('1-866-925-4419')], 'For former students and their families.'),
  line('CA', undefined, `${CA}|Missing and Murdered Indigenous Women and Girls Crisis Line`, 'Missing and Murdered Indigenous Women and Girls Crisis Line', [call('1-844-413-6649')]),

  ca('Alberta', '211 Alberta', [call('211'), text('211')], KEYWORD),
  ca('Alberta', 'Alberta Mental Health Line', [call('1-877-303-2642')]),
  ca('Alberta', 'Alberta Addiction Health Line', [call('1-866-332-2322')]),
  ca('Alberta', 'Health Link', [call('8-1-1')]),
  ca('Alberta', 'Family Violence Info Line', [both('310-1818')]),
  ca('Alberta', "Alberta's One Line for Sexual Violence", [both('1-866-403-8000')]),
  ca('British Columbia', 'Crisis line', [call('1-800-784-2433'), call('9-8-8')]),
  ca('British Columbia', '310 Mental Health Support', [call('310-6789')]),
  ca('British Columbia', 'KUU-US Crisis Response Service', [call('1-800-588-8717')], 'For Indigenous people in British Columbia.'),
  ca('Manitoba', 'Klinic Crisis Line', [call('204-786-8686'), call('1-888-322-3019'), ['TTY', '204-784-4097']]),
  ca('Manitoba', '211 Manitoba', [call('2-1-1')], 'Referral to services.'),
  ca('New Brunswick', 'Addiction and Mental Health Helpline', [call('1-866-355-5550')]),
  ca('New Brunswick', '211 New Brunswick', [call('211'), call('1-855-258-4126')], 'Referral to services.'),
  ca('New Brunswick', 'A Friendly Voice', [call('1-855-892-9992')], 'For people aged 55 and over.'),
  ca('Newfoundland and Labrador', 'Mental health and addictions crisis', [call('811')]),
  ca('Newfoundland and Labrador', 'Mental Health and Addictions Systems Navigator', [call('1-877-999-7589'), call('(709) 752-3916')], 'Help finding services.'),
  ca('Newfoundland and Labrador', 'Provincial Lifewise Warm Line', [call('1-855-753-2560'), call('(709) 753-2560')]),
  ca('Northwest Territories', '811 Helpline', [call('811'), call('1-844-259-1793')]),
  ca('Northwest Territories', 'Text line for adults', [text('741741')], KEYWORD),
  ca('Nova Scotia', 'Mental Health and Addictions Crisis Line', [call('1-888-429-8167')]),
  ca('Nova Scotia', '811, mental health and addictions advice', [call('811')], 'Not for emergencies.'),
  ca('Ontario', 'ConnexOntario Helpline', [call('1-866-531-2600')], 'Information about services for alcohol, drugs, gambling and mental illness.'),
  ca('Ontario', '211 Ontario', [call('2-1-1'), call('1-877-330-3213')], 'Referral to services.'),
  ca('Ontario', 'Good2Talk', [call('1-866-925-5454')], 'For post-secondary students.'),
  ca('Quebec', 'Info-Social 811', [call('8-1-1')]),
  ca('Quebec', 'Tel-jeunes, for young people', [call('1-800-263-2266'), text('514-600-1002')]),
  ca('Quebec', 'Tel-jeunes, for parents', [call('1-800-361-5085')]),
  ca('Saskatchewan', 'HealthLine', [call('811')]),
  ca('Saskatchewan', 'TAO Tel-Aide', [call('1-800-567-9699')]),
  ca('Saskatchewan', 'Métis Nation-Saskatchewan Crisis Line', [call('1-877-767-7572')]),
  ca('Yukon', 'Mental Wellness and Substance Use Services', [call('867-456-3838'), call('1-866-456-3838')]),
  ca('Yukon', 'After-hours withdrawal management', [call('867-667-8473')]),

  // United Kingdom
  line('GB', undefined, `${UK}|Samaritans`, 'Samaritans', [call('116 123'), call('0808 164 0123', 'Welsh-speaking line'), ['Relay UK', '18001 116 123']]),
  line('GB', undefined, `${UK}|Shout`, 'Shout', [text('85258')], KEYWORD),
  line('GB', undefined, `${UK}|Childline (under 19)`, 'Childline', [call('0800 1111')], 'Under 19.'),
  line('GB', undefined, `${UK}|NHS 111, mental health option`, 'NHS 111, England', [call('111')], 'England. ' + MENU),
  line('GB', undefined, `${UK}|NHS 111 Wales, press 2`, 'NHS 111 Wales', [call('111')], 'Wales. ' + MENU),

  // Ireland
  line('IE', undefined, `${IE}|Pieta (suicide and self-harm)`, 'Pieta', [call('1800 247 247'), text('51444')], 'Suicide and self-harm. ' + KEYWORD),

  // Australia
  line('AU', undefined, `${AU}|Lifeline`, 'Lifeline', [call('13 11 14'), text('0477 13 11 14')]),
  line('AU', undefined, `${AU}|Suicide Call Back Service`, 'Suicide Call Back Service', [call('1300 659 467')]),
  line('AU', undefined, `${AU}|Kids Helpline`, 'Kids Helpline', [call('1800 55 1800')], 'Ages 5 to 25.'),
  line('AU', undefined, `${AU}|Beyond Blue Support Service`, 'Beyond Blue Support Service', [call('1300 22 4636')]),
  line('AU', undefined, `${AU}|13YARN (Aboriginal and Torres Strait Islander peoples)`, '13YARN', [call('13 92 76')], 'For Aboriginal and Torres Strait Islander peoples.'),
  line('AU', undefined, `${AU}|MensLine Australia`, 'MensLine Australia', [call('1300 78 99 78')], 'For men.'),

  // New Zealand
  line('NZ', undefined, `${NZ}|1737, Need to talk?`, '1737, Need to talk?', [both('1737')]),
  line('NZ', undefined, `${NZ}|Alcohol and Drug Helpline`, 'Alcohol and Drug Helpline', [call('0800 787 797'), text('8681')]),
  line('NZ', undefined, `${NZ}|Lifeline Aotearoa`, 'Lifeline Aotearoa', [call('0800 543 354'), text('4357')], KEYWORD),
  line('NZ', undefined, `${NZ}|Suicide Crisis Helpline (0508 TAUTOKO)`, 'Suicide Crisis Helpline', [call('0508 828 865')]),
  line('NZ', undefined, `${NZ}|Youthline`, 'Youthline', [call('0800 376 633'), text('234')], 'For young people.'),

  // Other countries
  line('FR', undefined, `${OT}|France: 3114`, '3114, national suicide prevention line', [call('3114')]),
  line('DE', undefined, `${OT}|Germany: Telefonseelsorge`, 'TelefonSeelsorge', [call('0800 111 0 111'), call('0800 111 0 222'), call('116 123')]),
];

/** Confirmed rows deliberately not listed: the check matched their number only in separate pieces, never whole. */
export const LEFT_OUT: string[] = [
  `${A}|Delaware: Youth Crisis Support (Mobile Response Stabilization Services)`,
  `${N}|New Jersey: NJ Mental Health Cares`,
  `${N}|New Jersey: NJ Disaster Mental Health Helpline`,
  `${N}|Rhode Island: BH Link`,
  `${N}|Utah: Utah Domestic Violence Link Line`,
];
