import Handlebars from 'handlebars';
import { readFileSync, writeFileSync, unlinkSync, existsSync, mkdirSync, readdirSync } from 'fs';
import { exec } from 'child_process';
import { promisify } from 'util';
import { join } from 'path';
import { homedir } from 'os';

const execAsync = promisify(exec);

// Find Typst executable - check PATH first, then known locations
function getTypstPath(): string {
  // Known Windows WinGet installation locations
  const wingetPackagesDir = join(homedir(), 'AppData', 'Local', 'Microsoft', 'WinGet', 'Packages');

  if (existsSync(wingetPackagesDir)) {
    try {
      const packages = readdirSync(wingetPackagesDir);
      const typstPackage = packages.find(p => p.startsWith('Typst.Typst'));
      if (typstPackage) {
        const packageDir = join(wingetPackagesDir, typstPackage);
        // Find the typst.exe inside
        const findTypst = (dir: string): string | null => {
          const items = readdirSync(dir, { withFileTypes: true });
          for (const item of items) {
            const fullPath = join(dir, item.name);
            if (item.isFile() && item.name === 'typst.exe') {
              return fullPath;
            }
            if (item.isDirectory()) {
              const found = findTypst(fullPath);
              if (found) return found;
            }
          }
          return null;
        };
        const typstExe = findTypst(packageDir);
        if (typstExe) {
          console.log('Found Typst at:', typstExe);
          return `"${typstExe}"`;
        }
      }
    } catch (e) {
      console.error('Error searching for Typst:', e);
    }
  }

  // Fallback to PATH - assume it's available
  return 'typst';
}

// Register Handlebars helpers for Typst-safe output
Handlebars.registerHelper('typstEscape', function (text: string) {
  if (!text) return '';
  // Escape special Typst characters
  return String(text)
    .replace(/\\/g, '\\\\')
    .replace(/#/g, '\\#')
    .replace(/\*/g, '\\*')
    .replace(/_/g, '\\_')
    .replace(/\[/g, '\\[')
    .replace(/\]/g, '\\]')
    .replace(/\$/g, '\\$');
});

Handlebars.registerHelper('formatDate', function (date: string | Date) {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
});

Handlebars.registerHelper('add', function (a: number, b: number) {
  return a + b;
});

interface ManufacturerData {
  serialNo: number;
  productRange: string;
  name: string;
  address: string;
  licenseNo: string;
  dateOfIssue: string;
  validUpto: string;
  licensingAuthority: string;
}

interface ProductData {
  serialNo: number;
  commonName: string;
  tradeName: string;
  cibRegNo: string;
  cibDateOfIssue: string;
  mfgLicNo: string;
  mfgLicDateOfIssue: string;
  taluka: string;
}

interface ProductSection {
  header: string;
  products: ProductData[];
  hideTaluka?: boolean;
}

interface DealerData {
  firmName: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  licenseNo: string;
  licenseIssueDate: string;
  licenseValidUntil: string;
  premisesAddress: string;
}

interface CertificateData {
  requestNo: string;
  certificateDate: string;
  manufacturers: ManufacturerData[];
  productSections: ProductSection[];
  dealer: DealerData;
  validity: {
    from: string;
    until: string;
  };
}

export async function generateCertificatePDF(data: CertificateData): Promise<Buffer> {
  const templatesDir = join(__dirname, '..', '..', 'templates');
  const tempDir = join(__dirname, '..', '..', 'temp');

  // Ensure temp directory exists
  if (!existsSync(tempDir)) {
    mkdirSync(tempDir, { recursive: true });
  }

  // Generate unique filename
  const timestamp = Date.now();
  const typstFile = join(tempDir, `cert_${timestamp}.typ`);
  const pdfFile = join(tempDir, `cert_${timestamp}.pdf`);

  try {
    // Generate Typst source from template
    const typstSource = generateTypstSource(data);

    // Write to temp file
    writeFileSync(typstFile, typstSource, 'utf8');

    // Compile with Typst
    const typstCmd = getTypstPath();
    await execAsync(`${typstCmd} compile "${typstFile}" "${pdfFile}"`);

    // Read the PDF
    const pdfBuffer = readFileSync(pdfFile);

    return pdfBuffer;
  } finally {
    // Cleanup temp files
    try {
      if (existsSync(typstFile)) unlinkSync(typstFile);
      if (existsSync(pdfFile)) unlinkSync(pdfFile);
    } catch (e) {
      console.error('Cleanup error:', e);
    }
  }
}

function generateTypstSource(data: CertificateData): string {
  // Build manufacturers table rows
  const manufacturerRows = data.manufacturers.map((mfg, idx) => `
  [${idx + 1}.],
  [${mfg.productRange}],
  [${escapeTypst(mfg.name)}\\\\ ${escapeTypst(mfg.address)}],
  [${escapeTypst(mfg.licenseNo)}],
  [${mfg.dateOfIssue}],
  [${mfg.validUpto}],
  [${escapeTypst(mfg.licensingAuthority)}],`
  ).join('\n');

  // Build product sections
  let productRowsAll = '';
  data.productSections.forEach((section, sIdx) => {
    // Section header
    productRowsAll += `
  table.cell(colspan: 5, fill: rgb("#e8e8e8"))[
    *${escapeTypst(section.header)}*
  ],`;

    // Products in section
    section.products.forEach((prod, pIdx) => {
      const showTaluka = pIdx === 0 || !section.hideTaluka;
      const rowspan = pIdx === 0 && section.products.length > 1 ? `table.cell(rowspan: ${section.products.length})` : '';

      productRowsAll += `
  [${prod.serialNo}],
  [${escapeTypst(prod.commonName)}\\\\ (${escapeTypst(prod.tradeName)})],
  [${escapeTypst(prod.cibRegNo)} \\& ${prod.cibDateOfIssue}],
  [${escapeTypst(prod.mfgLicNo)} \\& ${prod.mfgLicDateOfIssue}],`;

      if (pIdx === 0) {
        if (section.products.length > 1) {
          productRowsAll += `
  table.cell(rowspan: ${section.products.length})[${escapeTypst(prod.taluka)}],`;
        } else {
          productRowsAll += `
  [${escapeTypst(prod.taluka)}],`;
        }
      }
    });
  });

  return `// Principal Certificate - Generated ${new Date().toISOString()}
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
  *No:* ${escapeTypst(data.requestNo)} #h(10em) *Date:* ${data.certificateDate}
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
  table.cell(fill: rgb("#f0f0f0"))[*Name of the Insecticide*\\ (Mention Trade Name, if any, in parenthesis)],
  table.cell(fill: rgb("#f0f0f0"))[*Address of the Manufacturing Premises*],
  table.cell(fill: rgb("#f0f0f0"))[*Licence No.*],
  table.cell(fill: rgb("#f0f0f0"))[*Date of Issue*],
  table.cell(fill: rgb("#f0f0f0"))[*Valid Upto*],
  table.cell(fill: rgb("#f0f0f0"))[*Name & Address of Licencing Authority*],
${manufacturerRows}
)

#v(0.8em)

#text(size: 10pt)[
  We hereby authorize M/S. *${escapeTypst(data.dealer.firmName)}* to Sell, stock, exhibit for sale, or distribute following insecticides, manufactured by us, in wholesale or retail in the Taluka / District / State as detailed below.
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
  table.cell(fill: rgb("#f0f0f0"))[*Common Name of the Insecticide*\\ (Mention Trade Name if any in Parenthesis)],
  table.cell(fill: rgb("#f0f0f0"))[*CIB Registration No. and Date of Issue*],
  table.cell(fill: rgb("#f0f0f0"))[*Mfg. Lic. No. & Date of Issue*],
  table.cell(fill: rgb("#f0f0f0"))[*Name of Taluka & District*],
${productRowsAll}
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
  [${escapeTypst(data.dealer.firmName)}],
  [${escapeTypst(data.dealer.address)}\\\\ Phone: ${escapeTypst(data.dealer.phone)}\\\\ Email: ${escapeTypst(data.dealer.email)}],
  [${escapeTypst(data.dealer.licenseNo)} \\&\\\\ ${data.dealer.licenseIssueDate}],
  [${data.dealer.licenseValidUntil}],
  [${escapeTypst(data.dealer.premisesAddress)}],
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
  This certificate has been issued to enable the distributor/dealer obtain licence to sell, stock or exhibit for sale or distribute the above-detailed insecticides, including those for stocking and use for commercial pest control operations, and is valid up to *${data.validity.until}*.
]

#v(0.3em)

#text(size: 9pt)[
  In case of revocation/Cancellation \\_\\_\\_\\_\\_\\_\\_\\_\\_\\_\\_\\_\\_\\_\\_\\_\\_\\_\\_(Date of Validity)
]

#v(0.8em)

// ==================== SIGNATURE SECTION ====================
#grid(
  columns: (1fr, 1fr),
  gutter: 2em,
  [
    #text(size: 10pt)[*Date:* ${data.certificateDate}]
    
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
  
  ${escapeTypst(data.dealer.firmName)}
  
  ${escapeTypst(data.dealer.address)}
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
`;
}

function escapeTypst(text: string | undefined | null): string {
  if (!text) return '';
  return String(text)
    .replace(/\\/g, '\\\\')
    .replace(/#/g, '\\#')
    .replace(/\*/g, '\\*')
    .replace(/_/g, '\\_')
    .replace(/\[/g, '\\[')
    .replace(/\]/g, '\\]')
    .replace(/\$/g, '\\$')
    .replace(/&/g, '\\&')
    .replace(/</g, '\\<')
    .replace(/>/g, '\\>')
    .replace(/@/g, '\\@');
}

export function buildCertificateData(request: any): CertificateData {
  // Group products by manufacturer for Table 1
  const mfgMap = new Map<string, {
    name: string;
    address: string;
    licenseNo: string;
    dateOfIssue: string;
    validUpto: string;
    licensingAuthority: string;
    products: any[];
    productIndices: number[];
  }>();

  let productIndex = 0;
  request.products.forEach((product: any) => {
    productIndex++;
    const mfgId = product.mfgUnit?.name || product.manufacturerId?.name || 'Unknown';

    if (!mfgMap.has(mfgId)) {
      mfgMap.set(mfgId, {
        name: product.mfgUnit?.name || product.manufacturerId?.name || 'Unknown',
        address: product.mfgUnit?.address || product.manufacturerId?.address || '',
        licenseNo: product.mfgUnit?.licenceNo || product.mfgLicenseNo || '',
        dateOfIssue: formatDate(product.mfgUnit?.dateOfIssue),
        validUpto: formatDate(product.mfgUnit?.validUntil || product.manufacturerId?.licenseValidUntil),
        licensingAuthority: product.mfgUnit?.licensingAuthority || 'Commissioner of Agriculture',
        products: [],
        productIndices: []
      });
    }

    const mfg = mfgMap.get(mfgId)!;
    mfg.products.push(product);
    mfg.productIndices.push(productIndex);
  });

  // Build manufacturers array for Table 1
  const manufacturers: ManufacturerData[] = [];
  let mfgSerialNo = 0;
  mfgMap.forEach((mfg) => {
    mfgSerialNo++;
    const indices = mfg.productIndices;
    let productRange = '';
    if (indices.length === 1) {
      productRange = `Products SL. No: ${indices[0]}`;
    } else {
      productRange = `Products SL. No: ${indices[0]}-${indices[indices.length - 1]} Listed below`;
    }

    manufacturers.push({
      serialNo: mfgSerialNo,
      productRange,
      name: mfg.name,
      address: mfg.address,
      licenseNo: mfg.licenseNo,
      dateOfIssue: mfg.dateOfIssue,
      validUpto: mfg.validUpto,
      licensingAuthority: mfg.licensingAuthority
    });
  });

  // Build product sections for Table 2
  const productSections: ProductSection[] = [];
  let globalProductNo = 0;
  mfgMap.forEach((mfg) => {
    const isOwnManufacture = mfg.name.toLowerCase().includes('amar');
    const header = isOwnManufacture
      ? `List of products manufactured and marketed by M/S. ${mfg.name}`
      : `List of products manufactured by M/S. ${mfg.name} and marketed by M/S. Amar Agri Science Pvt Ltd`;

    const products: ProductData[] = mfg.products.map((prod) => {
      globalProductNo++;
      return {
        serialNo: globalProductNo,
        commonName: prod.commonName || prod.name || '',
        tradeName: prod.tradeName || '',
        cibRegNo: prod.cibRegNo || prod.registrationNo || '',
        cibDateOfIssue: formatDate(prod.cibDateOfIssue),
        mfgLicNo: prod.mfgUnit?.licenceNo || mfg.licenseNo || '',
        mfgLicDateOfIssue: mfg.dateOfIssue,
        taluka: 'All Taluka and District of Andhra Pradesh'
      };
    });

    productSections.push({
      header,
      products,
      hideTaluka: true
    });
  });

  // Build dealer data for Table 3
  const dealer: DealerData = {
    firmName: request.dealer?.firmName || '',
    name: request.dealer?.name || '',
    address: request.dealer?.address || request.dealer?.territory?.districtName || '',
    phone: request.dealer?.phone || '',
    email: request.dealer?.email || '',
    licenseNo: request.dealer?.licenseNo || '',
    licenseIssueDate: formatDate(request.dealer?.licenseIssueDate),
    licenseValidUntil: formatDate(request.dealer?.licenseValidUntil),
    premisesAddress: request.dealer?.premisesAddress || request.dealer?.address || ''
  };

  return {
    requestNo: request.requestNo,
    certificateDate: formatDate(new Date()),
    manufacturers,
    productSections,
    dealer,
    validity: {
      from: formatDate(request.validity?.from),
      until: formatDate(request.validity?.until)
    }
  };
}

function formatDate(date: string | Date | undefined | null): string {
  if (!date) return '';
  const d = new Date(date);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}
