#!/usr/bin/env python3
"""Seed data -> data/db.js, supabase/seed.sql, s/<slug>.html, sitemap.xml"""
import json, os, html, shutil
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CHECKED = '2026-12-21'
SITE_URL = os.environ.get('SITE_URL', '').rstrip('/')

CATS = [('identity','Identity & Documents','पहचान और दस्तावेज़','🪪'),('csc','CSC & Digital Seva','सीएससी व डिजिटल सेवा','🖥️'),
('banking','Banking & Finance','बैंकिंग व वित्त','🏦'),('schemes','Government Schemes','सरकारी योजनाएँ','🤝'),('agri','Agriculture','कृषि','🌾'),
('education','Education','शिक्षा','🎓'),('jobs','Jobs & Labour','रोजगार व श्रम','💼'),('health','Health','स्वास्थ्य','🩺'),
('food','Ration & Food Security','राशन व खाद्य सुरक्षा','🍚'),('transport','Transport','परिवहन','🚗'),('utility','Utility & Bills','बिजली-पानी व बिल','💡'),
('business','Business & MSME','व्यवसाय व एमएसएमई','🏭'),('citizen','Complaints & Citizen Services','शिकायत व नागरिक सेवाएँ','📣'),('state','State Portals','राज्य पोर्टल','📍')]

STATES = [l.split('|') for l in """AP|Andhra Pradesh|आंध्र प्रदेश|S|https://www.ap.gov.in/
AR|Arunachal Pradesh|अरुणाचल प्रदेश|S|https://arunachalpradesh.gov.in/
AS|Assam|असम|S|https://www.assam.gov.in/
BR|Bihar|बिहार|S|https://state.bihar.gov.in/
CG|Chhattisgarh|छत्तीसगढ़|S|https://cgstate.gov.in/
GA|Goa|गोवा|S|https://www.goa.gov.in/
GJ|Gujarat|गुजरात|S|https://gujaratindia.gov.in/
HR|Haryana|हरियाणा|S|https://www.haryana.gov.in/
HP|Himachal Pradesh|हिमाचल प्रदेश|S|https://himachal.nic.in/
JH|Jharkhand|झारखंड|S|https://www.jharkhand.gov.in/
KA|Karnataka|कर्नाटक|S|https://karnataka.gov.in/
KL|Kerala|केरल|S|https://kerala.gov.in/
MP|Madhya Pradesh|मध्य प्रदेश|S|https://mp.gov.in/
MH|Maharashtra|महाराष्ट्र|S|https://maharashtra.gov.in/
MN|Manipur|मणिपुर|S|https://manipur.gov.in/
ML|Meghalaya|मेघालय|S|https://meghalaya.gov.in/
MZ|Mizoram|मिज़ोरम|S|https://mizoram.gov.in/
NL|Nagaland|नागालैंड|S|https://nagaland.gov.in/
OD|Odisha|ओडिशा|S|https://odisha.gov.in/
PB|Punjab|पंजाब|S|https://punjab.gov.in/
RJ|Rajasthan|राजस्थान|S|https://rajasthan.gov.in/
SK|Sikkim|सिक्किम|S|https://www.sikkim.gov.in/
TN|Tamil Nadu|तमिलनाडु|S|https://www.tn.gov.in/
TS|Telangana|तेलंगाना|S|https://www.telangana.gov.in/
TR|Tripura|त्रिपुरा|S|https://tripura.gov.in/
UP|Uttar Pradesh|उत्तर प्रदेश|S|https://up.gov.in/
UK|Uttarakhand|उत्तराखंड|S|https://uk.gov.in/
WB|West Bengal|पश्चिम बंगाल|S|https://wb.gov.in/
AN|Andaman & Nicobar Islands|अंडमान और निकोबार द्वीपसमूह|U|https://andamannicobar.gov.in/
CH|Chandigarh|चंडीगढ़|U|https://chandigarh.gov.in/
ND|Dadra & Nagar Haveli and Daman & Diu|दादरा और नगर हवेली तथा दमन और दीव|U|https://ddd.gov.in/
DL|Delhi|दिल्ली|U|https://delhi.gov.in/
JK|Jammu & Kashmir|जम्मू और कश्मीर|U|https://www.jk.gov.in/
LA|Ladakh|लद्दाख|U|https://ladakh.gov.in/
LD|Lakshadweep|लक्षद्वीप|U|https://lakshadweep.gov.in/
PY|Puducherry|पुदुच्चेरी|U|https://www.py.gov.in/""".split('\n')]

# badges: O online, C CSC operator, A authorised partner, S self-service, I info, T state specific
B = dict(O='Available Online', C='CSC Operator Required', A='Authorized Partner Required', S='Citizen Self-Service', I='Information Only', T='State Specific')
# slug|name|hindi|cat|department|url (~ prefix = pending verification)|badges|keywords|description|tags(p=popular,y=scheme)
RAW = """aadhaar|Aadhaar Services|आधार सेवाएँ|identity|Unique Identification Authority of India (UIDAI)|https://uidai.gov.in/|OS|aadhar uid myaadhaar update address|Aadhaar information, download and update services. Biometric updates need a visit to an authorised Aadhaar centre.|p
pan-protean|PAN Card (Protean)|पैन कार्ड|identity|Income Tax Department - PAN service provider Protean|https://www.protean-tinpan.com/|OS|pan nsdl new pan correction|Apply for a new PAN or a correction through Protean.|p
pan-utiitsl|PAN Card (UTIITSL)|पैन कार्ड (यूटीआई)|identity|Income Tax Department - PAN service provider UTIITSL|https://utiitsl.com/home|OS|pan uti e-pan|PAN application and e-PAN download through UTIITSL.|
e-pan|Instant e-PAN|तुरंत ई-पैन|identity|Income Tax Department|https://www.incometax.gov.in/iec/foportal/help/e-filing-generate-instant-e-pan-faq|OS|pan instant aadhaar|Official help page for getting an e-PAN using Aadhaar.|
pan-aadhaar-link|PAN-Aadhaar Linking|पैन-आधार लिंक|identity|Income Tax Department|https://www.incometax.gov.in/iec/foportal/help/e-filing-link-aadhaar-faq|OSI|link pan aadhar|Official guidance on linking PAN with Aadhaar.|
voter-id|Voter ID (Voters' Service Portal)|मतदाता पहचान पत्र|identity|Election Commission of India|https://voters.eci.gov.in/login|OS|epic election card nvsp form 6|Voter registration, correction and e-EPIC.|p
service-voter|Service Voter Registration|सर्विस वोटर पंजीकरण|identity|Election Commission of India|https://svp.eci.gov.in/|OS|army service voter|Registration portal for service voters.|
passport|Passport Seva|पासपोर्ट सेवा|identity|Ministry of External Affairs|https://www.passportindia.gov.in/psp|OS|passport tatkal reissue|Apply for a fresh or reissued passport and book an appointment.|p
digilocker|DigiLocker|डिजिलॉकर|identity|MeitY|https://www.digilocker.gov.in/|OS|digital documents marksheet certificate|Store and fetch digital copies of issued documents.|p
birth-death|Birth & Death Certificate (CRS)|जन्म व मृत्यु प्रमाण पत्र|identity|Office of the Registrar General of India|https://dc.crsorgi.gov.in/|OST|birth certificate death certificate crs|Civil Registration System. Some States run their own registration portals.|p
certificates|Caste, Income, Domicile & Character Certificates|जाति, आय, निवास व चरित्र प्रमाण पत्र|identity|State revenue and home departments|https://services.india.gov.in/|ITS|caste income domicile residence character certificate edistrict|Issued by State governments. Choose your State to find its portal; character certificates are often handled by police.|p
digital-seva|Digital Seva Portal|डिजिटल सेवा पोर्टल|csc|CSC e-Governance Services India Ltd|https://digitalseva.csc.gov.in/|C|vle csc login digital seva|Login portal for authorised CSC operators (VLEs). Needs a CSC ID.|p
csc-register|CSC Registration (VLE)|सीएससी पंजीकरण|csc|CSC e-Governance Services India Ltd|https://register.csc.gov.in/|OS|become vle csc id apply tec|Official registration site for people who want to run a CSC.|p
csc-info|Common Services Centres|कॉमन सर्विस सेंटर|csc|CSC e-Governance Services India Ltd|https://csc.gov.in/|I|csc centre locator services list|About CSC and the services offered through it.|p
csc-spv|CSC SPV Corporate Site|सीएससी एसपीवी|csc|CSC e-Governance Services India Ltd|https://cscspv.in/|I|cscspv|Information on CSC initiatives.|
digital-literacy|Digital Literacy|डिजिटल साक्षरता|csc|CSC e-Governance Services India Ltd|https://csc.gov.in/|IC|pmgdisha computer course|Information on digital literacy. Confirm with the centre which courses are running now.|
assisted-online|Online Application Assistance|ऑनलाइन आवेदन सहायता|csc|CSC e-Governance Services India Ltd|https://csc.gov.in/|C|form filling help portal assistance|A CSC operator can help fill government forms. Fees and availability vary by centre.|
tele-law|Tele-Law|टेली-लॉ|csc|Department of Justice|~https://www.tele-law.in/|C|legal advice lawyer|Legal advice facilitated through CSCs.|
bc-info|Business Correspondent (Bank Mitra)|बैंक मित्र (बीसी)|banking|Department of Financial Services / banks|https://pmjdy.gov.in/about|AI|bc bank mitra kiosk banking|Banking points run by bank-authorised correspondents. Needs bank BC authorisation.|
aeps|Aadhaar Enabled Payment System (AePS)|आधार आधारित भुगतान|banking|National Payments Corporation of India (NPCI)|https://www.npci.org.in/product/aeps|AI|aeps cash withdrawal biometric balance enquiry mini statement|Cash withdrawal, balance enquiry and mini statement with Aadhaar at an authorised banking point. Needs a biometric device.|p
dmt|Domestic Money Transfer|घरेलू मनी ट्रांसफर|banking|Banks and authorised payment partners|~https://www.npci.org.in/product/imps|A|dmt money transfer imps|Money transfer through an authorised agent.|
jan-dhan|Jan Dhan Account Opening|जन धन खाता|banking|Department of Financial Services|https://pmjdy.gov.in/scheme|IA|pmjdy zero balance account opening|Basic bank account under PMJDY. Opened by a bank or its authorised correspondent.|py
dbt|Direct Benefit Transfer (DBT)|डीबीटी|banking|DBT Mission, Government of India|https://dbtbharat.gov.in/|I|dbt subsidy payment|Information on benefit transfers to bank accounts.|
jan-suraksha|Jan Suraksha Insurance & Pension|जन सुरक्षा बीमा व पेंशन|banking|Department of Financial Services|https://jansuraksha.gov.in/|IA|pmsby pmjjby apy atal pension insurance|PMSBY, PMJJBY and Atal Pension Yojana. Enrol through your bank.|y
pension-life|Jeevan Pramaan (Life Certificate)|जीवन प्रमाण|banking|MeitY / pension disbursing agencies|~https://jeevanpramaan.gov.in/|OC|pensioner life certificate|Digital life certificate for pensioners; needs biometric authentication.|
fin-literacy|Financial Literacy Material|वित्तीय साक्षरता|banking|Department of Financial Services|https://pmjdy.gov.in/files/Financial-Literacy/flc-skilling-material/English/WorkBook.pdf|I|financial literacy workbook|PMJDY financial literacy workbook (PDF).|
pm-kisan|PM-KISAN Samman Nidhi|पीएम किसान सम्मान निधि|schemes|Department of Agriculture & Farmers Welfare|https://pmkisan.gov.in/|OSy|pmkisan kisan installment ekyc farmer|Income support scheme for eligible farmer families; registration and status.|py
pmjay|Ayushman Bharat PM-JAY|आयुष्मान भारत|schemes|National Health Authority|~https://beneficiary.nha.gov.in/|OSC|ayushman card pmjay golden card health insurance|Check eligibility and get the Ayushman card.|py
pmay-u|PM Awas Yojana - Urban 2.0|प्रधानमंत्री आवास योजना - शहरी|schemes|Ministry of Housing & Urban Affairs|https://pmay-urban.gov.in/|OS|pmay house urban awas|Urban housing assistance.|py
pmay-g|PM Awas Yojana - Gramin|प्रधानमंत्री आवास योजना - ग्रामीण|schemes|Ministry of Rural Development|https://pmayg.dord.gov.in/netiay/loginmaster.aspx|I|pmayg rural house awas|Rural housing programme system (login for officials and stakeholders).|y
ujjwala|PM Ujjwala Yojana|प्रधानमंत्री उज्ज्वला योजना|schemes|Ministry of Petroleum & Natural Gas|https://www.pmuy.gov.in/|OS|pmuy lpg gas free connection|LPG connections for eligible households.|py
vishwakarma|PM Vishwakarma|पीएम विश्वकर्मा|schemes|Ministry of MSME|https://pmvishwakarma.gov.in/|C|artisan craftsman toolkit loan|Support for traditional artisans and craftspeople.|py
svanidhi|PM SVANidhi|पीएम स्वनिधि|schemes|Ministry of Housing & Urban Affairs|https://www.pmsvanidhi.mohua.gov.in/|OSC|street vendor loan|Working capital loans for street vendors.|py
nsap|National Social Assistance Programme|राष्ट्रीय सामाजिक सहायता कार्यक्रम|schemes|Ministry of Rural Development|~https://nsap.nic.in/|IT|old age widow disability pension|Old age, widow and disability pension assistance, implemented with States.|y
pmmvy|PM Matru Vandana Yojana|प्रधानमंत्री मातृ वंदना योजना|schemes|Ministry of Women & Child Development|https://pmmvy.wcd.gov.in/|OS|maternity women pregnancy|Maternity benefit scheme.|y
mission-shakti|Mission Shakti|मिशन शक्ति|schemes|Ministry of Women & Child Development|https://missionshakti.wcd.gov.in/|I|women safety empowerment|Programme for women's safety and empowerment.|y
myscheme|myScheme (Find Schemes)|मेरी योजना|schemes|MeitY / NeGD|https://www.myscheme.gov.in/|OS|state schemes eligibility finder|Search central and State schemes by eligibility.|py
farmer-reg|PM-KISAN Farmer Registration|किसान पंजीकरण|agri|Department of Agriculture & Farmers Welfare|https://pmkisan.gov.in/RegistrationFormupdated.aspx|OSC|new farmer registration|New farmer registration form for PM-KISAN.|
pmfby|Crop Insurance (PMFBY)|प्रधानमंत्री फसल बीमा योजना|agri|Department of Agriculture & Farmers Welfare|https://pmfby.gov.in/|OSC|crop insurance fasal bima|Apply for crop insurance and check status.|py
enam|e-NAM|ई-नाम|agri|Small Farmers' Agribusiness Consortium|https://enam.gov.in/web/Enam_ctrl/enam_registration|OS|mandi market trading|Registration for the National Agriculture Market.|
soil-health|Soil Health Card|मृदा स्वास्थ्य कार्ड|agri|Department of Agriculture & Farmers Welfare|https://soilhealth.dac.gov.in/|I|soil test|Soil testing and health card information.|
kcc|Kisan Credit Card|किसान क्रेडिट कार्ड|agri|Banks / myScheme|https://rules.myscheme.gov.in/en/check-eligibility/kcc|IS|kcc farm loan|Check eligibility; apply through a bank.|y
agri-dept|Agriculture & Farmers Welfare Department|कृषि एवं किसान कल्याण विभाग|agri|Government of India|~https://agriwelfare.gov.in/|I|agriculture department farmer welfare|Department schemes and notices.|
nsp|National Scholarship Portal|राष्ट्रीय छात्रवृत्ति पोर्टल|education|MeitY / Ministry of Education|https://scholarships.gov.in/|OS|scholarship nsp otr student|Apply and track central and many State scholarships.|p
nta|National Testing Agency|राष्ट्रीय परीक्षा एजेंसी|education|Ministry of Education|https://nta.ac.in/|OS|exam form jee neet cuet admit card|Entrance exam forms, notices and results.|p
ugc-net|UGC-NET|यूजीसी नेट|education|National Testing Agency|https://ugcnet.nta.ac.in/|OS|net jrf exam|UGC-NET application and results.|
cbse-results|CBSE Results|सीबीएसई परिणाम|education|Central Board of Secondary Education|~https://results.cbse.nic.in/|S|result 10th 12th board|Board examination results.|
swayam|SWAYAM Online Courses|स्वयं ऑनलाइन कोर्स|education|Ministry of Education|https://swayam.gov.in/|OS|mooc course|Free online courses.|
academic-docs|Academic Documents (DigiLocker NAD)|शैक्षणिक दस्तावेज़|education|MeitY|https://nad.digilocker.gov.in/faq|I|marksheet degree nad|How academic records work in DigiLocker.|
skill-india|Skill India Digital Hub|स्किल इंडिया डिजिटल|jobs|Ministry of Skill Development|https://www.skillindiadigital.gov.in/|OS|skill training pmkvy course|Skill courses and training.|p
e-shram|e-Shram|ई-श्रम|jobs|Ministry of Labour & Employment|https://eshram.gov.in/indexmain|OSC|eshram unorganised worker labour card|Registration for unorganised workers.|p
epfo|EPFO|ईपीएफओ|jobs|Employees' Provident Fund Organisation|https://www.epfindia.gov.in/site_en/|OS|pf uan passbook provident fund pension|Provident fund information and member services.|p
ncs|National Career Service|राष्ट्रीय करियर सेवा|jobs|Ministry of Labour & Employment|https://ncs.gov.in/|OS|employment registration job search government jobs|Employment registration and job search.|p
apprentice|Apprenticeship India|अप्रेंटिसशिप|jobs|Ministry of Skill Development|https://www.apprenticeshipindia.gov.in/|OS|apprentice naps iti|Apprenticeship registration.|
labour-welfare|Labour Welfare Schemes|श्रमिक कल्याण योजनाएँ|jobs|Central and State labour departments|https://www.myscheme.gov.in/find-scheme|IT|construction worker welfare|Find labour welfare schemes for your State.|y
abha|ABHA (Health ID)|आभा हेल्थ आईडी|health|National Health Authority|~https://abha.abdm.gov.in/|OS|abha health id abdm|Create your Ayushman Bharat Health Account.|p
abdm|Ayushman Bharat Digital Mission|आयुष्मान भारत डिजिटल मिशन|health|National Health Authority|https://abdm.gov.in/faq/1000|I|abdm digital health|Official information about ABDM and ABHA.|
esanjeevani|eSanjeevani Telemedicine|ई-संजीवनी|health|Ministry of Health & Family Welfare|~https://esanjeevani.mohfw.gov.in/|OSC|telemedicine doctor online|Online doctor consultation.|
nfsa|Ration Card - Apply (NFSA)|राशन कार्ड आवेदन|food|Department of Food & Public Distribution|https://nfsa.gov.in/portal/apply_ration_card|OT|ration card apply nfsa food|State-wise ration card application links.|p
nfsa-login|NFSA Public Login|एनएफएसए लॉगिन|food|Department of Food & Public Distribution|https://nfsa.gov.in/sso/frmPublicLogin.aspx|OST|ration beneficiary status|Public login for ration card services where enabled.|
parivahan|Parivahan|परिवहन सेवा|transport|Ministry of Road Transport & Highways|https://parivahan.gov.in/|OST|transport rto vehicle|Gateway to vehicle and licence services.|p
sarathi|Driving Licence (Sarathi)|ड्राइविंग लाइसेंस|transport|Ministry of Road Transport & Highways|https://sarathi.parivahan.gov.in/sarathiservice/stateSelection.do|OST|dl learner licence sarathi driving|Learner and driving licence services by State.|p
vahan|Vehicle Registration (Vahan)|वाहन पंजीकरण|transport|Ministry of Road Transport & Highways|https://vahan.parivahan.gov.in/vahanservice/|OST|rc fitness tax ownership transfer|Vehicle registration related services.|
echallan|Traffic e-Challan|ई-चालान|transport|Ministry of Road Transport & Highways|~https://echallan.parivahan.gov.in/|OST|challan fine traffic|Check and pay traffic challans.|
mparivahan|mParivahan|एम-परिवहन|transport|Ministry of Road Transport & Highways|https://mparivahan.parivahan.gov.in/|S|app virtual rc dl|Mobile app for digital RC and licence.|
bbps|Bill Payments (Bharat Connect / BBPS)|बिल भुगतान|utility|NPCI Bharat BillPay|~https://www.bharat-billpay.com/|OSA|electricity water bill recharge bbps|Pay electricity, water and other bills through authorised apps, banks or agents.|
lpg|LPG Services|एलपीजी गैस सेवाएँ|utility|Oil marketing companies|~https://www.mylpg.in/|OS|gas cylinder booking|LPG connection and refill services.|
umang|UMANG|उमंग|utility|MeitY / NeGD|https://web.umang.gov.in/landing/services|OS|app utility bills many services|Many central and State services in one app.|p
udyam|Udyam (MSME) Registration|उद्यम पंजीकरण|business|Ministry of MSME|https://udyamregistration.gov.in/|OS|msme udyog aadhaar|Free official MSME registration.|p
gst|GST Portal|जीएसटी पोर्टल|business|GST Network|https://www.gst.gov.in/|OS|gst registration return|GST registration, returns and payments.|
fssai|FSSAI Licence (FoSCoS)|एफएसएसएआई लाइसेंस|business|Food Safety and Standards Authority of India|https://foscos.fssai.gov.in/|OS|food licence foscos|Food business licence and registration.|
gem|Government e-Marketplace (GeM)|जेम|business|Department of Commerce|https://gem.gov.in/|OS|procurement tender seller|Government procurement marketplace.|
mca|Company Registration (MCA)|कंपनी पंजीकरण|business|Ministry of Corporate Affairs|~https://www.mca.gov.in/|OS|company llp incorporation|Company and LLP services.|
cpgrams|CPGRAMS Public Grievance|जन शिकायत पोर्टल|citizen|DARPG|https://pgportal.gov.in/|OS|complaint grievance pg portal|Lodge and track grievances against government departments.|p
rti|RTI Online|आरटीआई ऑनलाइन|citizen|Department of Personnel & Training|~https://rtionline.gov.in/|OS|right to information|File RTI requests to central public authorities.|
nch|National Consumer Helpline|राष्ट्रीय उपभोक्ता हेल्पलाइन|citizen|Department of Consumer Affairs|https://consumerhelpline.gov.in/public/|OS|consumer complaint 1915|Register consumer complaints.|
e-jagriti|e-Jagriti (Consumer Commissions)|ई-जागृति|citizen|Department of Consumer Affairs|https://e-jagriti.gov.in/|OS|consumer court case filing|File consumer commission cases online.|
panchayat|Panchayat & Municipal Services|पंचायत व नगर पालिका सेवाएँ|citizen|Local Government Directory|https://lgdirectory.gov.in/|IT|gram panchayat municipality lgd district block village|Official directory of districts, blocks, panchayats and local bodies.|
services-india|National Government Services Portal|राष्ट्रीय सेवा पोर्टल|citizen|Government of India|https://services.india.gov.in/|IS|all services|Official catalogue of central and State services.|
indiagov|National Portal of India|भारत का राष्ट्रीय पोर्टल|citizen|Government of India|https://www.india.gov.in/|I|india.gov|The national portal.|
igod|Government Web Directory (IGOD)|सरकारी वेब निर्देशिका|citizen|National Informatics Centre|https://igod.gov.in/sg/states|I|directory websites state district|Directory of government websites by State.|"""

STATE_SERVICES = """UP|e-District Uttar Pradesh|ई-डिस्ट्रिक्ट उत्तर प्रदेश|https://edistrict.up.gov.in/|OSC
BR|RTPS / ServicePlus Bihar|आरटीपीएस बिहार|https://serviceonline.bihar.gov.in/|OSC
DL|e-District Delhi|ई-डिस्ट्रिक्ट दिल्ली|https://edistrict.delhigovt.nic.in/|OS
MH|Aaple Sarkar Maharashtra|आपले सरकार|https://aaplesarkar.mahaonline.gov.in/|OSC
RJ|eMitra Rajasthan|ई-मित्र राजस्थान|https://emitra.rajasthan.gov.in/|OSC
MP|MP e-Seva|एमपी ई-सेवा|https://eseva.mp.gov.in/cms/|OS
TR|e-District Tripura|ई-डिस्ट्रिक्ट त्रिपुरा|https://edistrict.tripura.gov.in/|OSC
AN|Andaman & Nicobar e-Seva|अंडमान निकोबार ई-सेवा|https://anieseva.andamannicobar.gov.in/|OS"""

def service(slug,name,hi,cat,dept,url,badges,kw,desc,tags,states):
    pending = url.startswith('~'); url = url.lstrip('~')
    return dict(slug=slug,name=name,name_hi=hi,category=cat,department=dept,official_url=url,application_url='',
        verified=not pending,checked_on=None if pending else CHECKED,badges=[B[c] for c in badges if c in B],keywords=kw,
        description=desc,eligibility='',documents='',states=states,popular='p' in tags,scheme='y' in tags or cat=='schemes',
        icon_url='',added_on=CHECKED,published=True)

services=[]
for l in RAW.split('\n'):
    f=l.split('|'); assert len(f)==10,l
    services.append(service(*f, []))
names={c:n for c,n,*_ in STATES}
for l in STATE_SERVICES.split('\n'):
    c,n,hi,u,b=l.split('|')
    services.append(service('state-service-'+c.lower(),n,hi,'state',f'Government of {names[c]}',u,b+'T',
        f'{names[c]} certificate caste income domicile edistrict',f'Online citizen services of {names[c]}, such as certificates where offered.','',[c]))
for c,n,hi,t,u in STATES:
    services.append(service('portal-'+c.lower(),f'{n} State Portal' if t=='S' else f'{n} UT Portal',f'{hi} पोर्टल','state',
        f'Government of {n}',u,'ITS',f'{n} {hi} government portal',f'Official portal of {n}: departments, notices and services.','',[c]))
assert len({s['slug'] for s in services})==len(services)

db=dict(categories=[dict(id=a,name=b,name_hi=c,icon=d,sort=i) for i,(a,b,c,d) in enumerate(CATS)],
 states=[dict(code=c,name=n,name_hi=h,type='state' if t=='S' else 'ut') for c,n,h,t,u in STATES],
 districts=[], services=services,
 settings=dict(ticker=[{'slug':s,'latest':False} for s in 'aadhaar pan-protean voter-id pm-kisan nsp nfsa jan-suraksha sarathi e-shram'.split()],
   sections={k:True for k in 'categories ticker schemes csc states recent links about'.split()}))
open(f'{R}/data/db.js','w').write('window.GD_SEED='+json.dumps(db,ensure_ascii=False)+';\n')

q=lambda v:'null' if v is None else "'"+str(v).replace("'","''")+"'"
sql=['-- Run after schema.sql','begin;']
for c in db['categories']: sql.append(f"insert into categories values({q(c['id'])},{q(c['name'])},{q(c['name_hi'])},{q(c['icon'])},{c['sort']}) on conflict do nothing;")
for s in db['states']: sql.append(f"insert into states values({q(s['code'])},{q(s['name'])},{q(s['name_hi'])},{q(s['type'])}) on conflict do nothing;")
for s in services: sql.append(f"select _upsert_service({q(json.dumps(s,ensure_ascii=False))}::jsonb);")
for k,v in db['settings'].items(): sql.append(f"insert into site_settings values({q(k)},{q(json.dumps(v))}::jsonb) on conflict do nothing;")
sql.append('commit;')
open(f'{R}/supabase/seed.sql','w').write('\n'.join(sql)+'\n')

e=html.escape
shutil.rmtree(f'{R}/s',ignore_errors=True); os.makedirs(f'{R}/s')
for s in services:
    link=(f'<p><a class="btn" href="{e(s["official_url"])}" target="_blank" rel="noopener noreferrer">Open Official Website →</a></p>' if s['verified'] else '<p><b>Pending Verification</b> — no official link is published yet.</p>')
    canon=f'<link rel="canonical" href="{e(SITE_URL)}/s/{s["slug"]}.html">' if SITE_URL else ''
    open(f'{R}/s/{s["slug"]}.html','w').write(f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(s["name"])} ({e(s["name_hi"])}) | GRAM DIGITAL</title><meta name="description" content="{e(s["description"])}">{canon}<link rel="stylesheet" href="../assets/styles.css"></head>
<body><main class="wrap section"><p><a href="../index.html">← GRAM DIGITAL</a></p><div class="card"><h1>{e(s["name"])}</h1><h2 lang="hi">{e(s["name_hi"])}</h2>
<p>{e(s["description"])}</p><p><b>Department:</b> {e(s["department"])}</p>{link}
<p><a href="../index.html#/service/{s["slug"]}">Full details</a></p><p class="muted">GRAM DIGITAL is a private directory, not a government website or an authorised CSC centre.</p></div></main></body></html>''')
if SITE_URL:
    urls=[f'{SITE_URL}/']+[f'{SITE_URL}/s/{s["slug"]}.html' for s in services]
    open(f'{R}/sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>{e(u)}</loc></url>' for u in urls)+'</urlset>')
    open(f'{R}/robots.txt','w').write(f'User-agent: *\nDisallow: /admin.html\nSitemap: {SITE_URL}/sitemap.xml\n')
else:
    open(f'{R}/robots.txt','w').write('User-agent: *\nDisallow: /admin.html\n')
v=sum(s['verified'] for s in services)
print(len(services),'services;',v,'with link;',len(services)-v,'pending')
