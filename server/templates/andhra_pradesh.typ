// Principal Certificate Template - NATCO Format
// Matching exact layout from NATCO_PharmaLtd.docx

#set page(
  paper: "a4",
  margin: (x: 1.2cm, y: 1.2cm),
)

#set text(
  font: "Times New Roman",
  size: 10pt,
)

#set par(
  justify: true,
  leading: 0.5em,
)

// ==================== HEADER ====================
#align(center)[
  #text(size: 10pt, weight: "bold")[APPENDIX]
  
  #v(0.4em)
  
  #text(size: 14pt, weight: "bold")[
    #underline[Principal Certificate]
  ]
  
  #v(0.3em)
  
  #text(size: 9pt, style: "italic")[
    (See clause (i) Sub-rule (4A) of rule 10)
  ]
  
  #v(0.4em)
  
  #text(size: 12pt, weight: "bold")[
    AMAR AGRI SCIENCE PVT LTD
  ]
]

#v(0.4em)

#text(size: 9pt)[
  *Registered Office:* Amar Agri Science Pvt Ltd, Road No. 12, Banjara Hills, Hyderabad, Telangana - 500034. Tel. 040-23547532
]

#v(0.2em)

#text(size: 9pt)[
  *Factory:* Plot No. 45, IDA Jeedimetla, Hyderabad - 500055, Telangana
]

#v(0.3em)

#text(size: 10pt)[
  *No:* {{requestNo}} #h(10em) *Date:* {{certificateDate}}
]

#v(0.4em)

#text(size: 10pt)[
  We Manufacture the following insecticide(s) as per the details given below:
]

#v(0.4em)

// ==================== TABLE 1: MANUFACTURING PREMISES ====================
#table(
  columns: (35pt, 1.3fr, 1.8fr, 0.8fr, 0.6fr, 0.6fr, 1.2fr),
  align: (center, left, left, center, center, center, left),
  stroke: 0.5pt,
  inset: 4pt,
  
  // Header
  table.cell(fill: rgb("#f0f0f0"))[*SI. No.*],
  table.cell(fill: rgb("#f0f0f0"))[*Name of the Insecticide*\ (Mention Trade Name, if any, in parenthesis)],
  table.cell(fill: rgb("#f0f0f0"))[*Address of the Manufacturing Premises*],
  table.cell(fill: rgb("#f0f0f0"))[*Licence No.*],
  table.cell(fill: rgb("#f0f0f0"))[*Date of Issue*],
  table.cell(fill: rgb("#f0f0f0"))[*Valid Upto*],
  table.cell(fill: rgb("#f0f0f0"))[*Name & Address of Licencing Authority*],
  
  // Row 1 - Amar Hyderabad Unit
  [1.],
  [Products SL. No: 1-3],
  [Amar Agri Science Pvt Ltd\ Plot No. 45, IDA Jeedimetla,\ Hyderabad - 500055, Telangana],
  [TG/37/MFG/\ PM/2018/001],
  [15-03-2018],
  [14-03-2025],
  [Commissioner of Agriculture, Govt. of Telangana, Hyderabad],
  
  // Row 2 - Amar Nellore Unit
  [2.],
  [Products SL. No: 4-5 Listed below],
  [Amar Agri Science Pvt Ltd\ Plot No. 56, APIIC Industrial Estate,\ Sri Potti Sriramulu Nellore - 524004, AP],
  [AP/37/MFG/\ PM/2021/089],
  [25-08-2021],
  [24-08-2028],
  [Commissioner of Agriculture, Govt. of Andhra Pradesh, Guntur],
  
  // Row 3 - Syngenta
  [3.],
  [Products SL. No. 6-7 Listed below],
  [Syngenta India Limited\ Plot No. 3301, GIDC Estate, Ankleshwar,\ Dist Bharuch, Gujarat - 393002],
  [GJ/MFG/244],
  [18-12-1984],
  [31-12-2025],
  [Deputy Director of Agriculture (Pesticide), Gandhinagar, Gujarat],
  
  // Row 4 - BASF
  [4.],
  [Products SL. No. 8 Listed below],
  [BASF India Limited\ Plot No. 2808, GIDC Estate, Ankleshwar,\ Dist Bharuch, Gujarat - 393002],
  [GJ/MFG/374],
  [19-09-1996],
  [31-12-2025],
  [Deputy Director of Agriculture (Pesticide), Gandhinagar, Gujarat],
)

#v(0.8em)

#text(size: 10pt)[
  We hereby authorize M/S. *{{dealer.firmName}}* to Sell, stock, exhibit for sale, or distribute following insecticides, manufactured by us, in wholesale or retail in the Taluka / District / State as detailed below.
]

#v(0.5em)

// ==================== TABLE 2: PRODUCT DETAILS ====================
#table(
  columns: (35pt, 2fr, 1.5fr, 1.2fr, 1.3fr),
  align: (center, left, left, left, left),
  stroke: 0.5pt,
  inset: 4pt,
  
  // Header
  table.cell(fill: rgb("#f0f0f0"))[*SL. No.*],
  table.cell(fill: rgb("#f0f0f0"))[*Common Name of the Insecticide*\ (Mention Trade Name if any in Parenthesis)],
  table.cell(fill: rgb("#f0f0f0"))[*CIB Registration No. and Date of Issue*],
  table.cell(fill: rgb("#f0f0f0"))[*Mfg. Lic. No. & Date of Issue*],
  table.cell(fill: rgb("#f0f0f0"))[*Name of Taluka & District*],
  
  // Section Header - Amar Own Products
  table.cell(colspan: 5, fill: rgb("#e8e8e8"))[
    *List of products manufactured and marketed by M/S. Amar Agri Science Pvt Ltd*
  ],
  
  [1],
  [Thiamethoxam 30% FS\ (Amar Thio FS)],
  [CIR-167884/2019-Thiamethoxam (FS) (409)-2094 & 21-10-2020],
  [TG/37/MFG/PM/2018/001 & 15-03-2018],
  table.cell(rowspan: 3)[All Taluka and District of Andhra Pradesh],
  
  [2],
  [Thiamethoxam 25% WG\ (Amar Jewel)],
  [CIR-41901/2003-Thiamethoxam (WG) (225)-32 & 17-01-2003],
  [TG/37/MFG/PM/2018/001 & 15-03-2018],
  
  [3],
  [Imidacloprid 17.8% SL\ (Amar Imida)],
  [CIR-110858/2013-Imidacloprid (SL) (343)-42 & 20-12-2013],
  [TG/37/MFG/PM/2018/001 & 15-03-2018],
  
  // Section Header - Products from Nellore Unit
  table.cell(colspan: 5, fill: rgb("#e8e8e8"))[
    *List of products manufactured by M/S. Amar Agri Science Pvt Ltd (Nellore Unit) and marketed by M/S. Amar Agri Science Pvt Ltd*
  ],
  
  [4],
  [Lambda Cyhalothrin 5% EC\ (Amar Lambda)],
  [CIR-60703/2008-Lambda Cyhalothrin (EC) (292)-238 & 15-05-2008],
  [AP/37/MFG/PM/2021/089 & 25-08-2021],
  table.cell(rowspan: 2)[All Taluka and District of Andhra Pradesh],
  
  [5],
  [Monocrotophos 36% SL\ (Amar Mono)],
  [CIR-26914/97-Monocrotophos (SL)-24 & 19-09-1997],
  [AP/37/MFG/PM/2021/089 & 25-08-2021],
  
  // Section Header - Syngenta Products
  table.cell(colspan: 5, fill: rgb("#e8e8e8"))[
    *List of products manufactured by M/S. Syngenta India Limited and marketed by M/S. Amar Agri Science Pvt Ltd*
  ],
  
  [6],
  [Profenofos 50% EC\ (Amar Pro)],
  [CIR-137559/2017-Profenofos (EC) (374)-16 & 24-04-2017],
  [GJ/MFG/244 & 18-12-1984],
  table.cell(rowspan: 2)[All Taluka and District of Andhra Pradesh],
  
  [7],
  [Acephate 75% SP\ (Amar Ace)],
  [CIR-891/2008-Acephate (SP) (293)-05 & 17-11-2008],
  [GJ/MFG/244 & 18-12-1984],
  
  // Section Header - BASF Products
  table.cell(colspan: 5, fill: rgb("#e8e8e8"))[
    *List of products manufactured by M/S. BASF India Limited and marketed by M/S. Amar Agri Science Pvt Ltd*
  ],
  
  [8],
  [Mancozeb 75% WP\ (Amar Zeb)],
  [CIR-100018/2021-Mancozeb (WP) (424)-1 & 10-05-2021],
  [GJ/MFG/374 & 19-09-1996],
  [All Taluka and District of Andhra Pradesh],
)

#v(0.6em)

#text(size: 10pt)[
  The above mentioned dealer shall obtain the above-detailed insecticides
]

#text(size: 10pt)[
  *Directly from us:* Amar Agri Science Pvt Ltd
]

#text(size: 10pt)[
  *From the following distributor(s):*
]

#v(0.4em)

// ==================== TABLE 3: DISTRIBUTOR DETAILS ====================
#table(
  columns: (35pt, 1fr, 1.5fr, 1fr, 0.7fr, 1.3fr),
  align: (center, left, left, left, center, left),
  stroke: 0.5pt,
  inset: 4pt,
  
  // Header
  table.cell(fill: rgb("#f0f0f0"))[*Sl. No.*],
  table.cell(fill: rgb("#f0f0f0"))[*Name of Distributor(s)*],
  table.cell(fill: rgb("#f0f0f0"))[*Complete Address, Phone No. & Email of the Distributor(s)*],
  table.cell(fill: rgb("#f0f0f0"))[*License Number and Date w.r.t. distribution of above insecticides*],
  table.cell(fill: rgb("#f0f0f0"))[*Date of Validity of the Licence*],
  table.cell(fill: rgb("#f0f0f0"))[*Complete Address of the Premises, where the Distributor is stocking Insecticides*],
  
  // Dealer Row
  [1],
  [{{dealer.firmName}}],
  [{{dealer.address}}\ Phone: {{dealer.phone}}\ Email: {{dealer.email}}],
  [{{dealer.licenseNo}} &\ {{dealer.licenseIssueDate}}],
  [{{dealer.licenseValidUntil}}],
  [{{dealer.premisesAddress}}],
)

#v(0.6em)

#text(size: 9pt)[
  The Dealer to whom this principal certificate has been issued shall procure above-detailed insecticides from the above mentioned distributor. In the event of procuring these insecticides from any other distributor, this certificate shall become null and void.
]

#v(0.3em)

#text(size: 9pt)[
  Before issuing this certificate, we certify that we have inspected and ensured that the above-mentioned distributor / dealer have adequate space and facilities to stock safely above-detailed insecticides and to maintain their quality on shelf and have obtained an undertaking to the effect that the insecticide(s) shall be stocked accordingly to maintain their quality on shelf under every circumstances.
]

#v(0.3em)

#text(size: 9pt)[
  This certificate has been issued to enable the distributor/dealer obtain licence to sell, stock or exhibit for sale or distribute the above-detailed insecticides, including those for stocking and use for commercial pest control operations, and is valid up to *{{validity.until}}*.
]

#v(0.3em)

#text(size: 9pt)[
  In case of revocation/Cancellation \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_(Date of Validity)
]

#v(0.8em)

// ==================== SIGNATURE SECTION ====================
#grid(
  columns: (1fr, 1fr),
  gutter: 2em,
  [
    #text(size: 10pt)[*Date:* {{certificateDate}}]
    
    #text(size: 10pt)[*Place:* Hyderabad]
  ],
  align(right)[
    #v(1.5em)
    #line(length: 150pt)
    #text(size: 9pt)[Signature with company seal]
  ]
)

#v(0.6em)

#text(size: 9pt)[
  *To,*
  
  {{dealer.firmName}}
  
  {{dealer.address}}
]

#v(0.4em)

#text(size: 9pt)[
  *Copy for information to:*
  
  The Licensing Officer:
  
  Commissioner of Agriculture, Andhra Pradesh, Guntur
]

#v(0.8em)

#align(right)[
  #line(length: 150pt)
  #text(size: 9pt)[Signature with company's seal]
]
