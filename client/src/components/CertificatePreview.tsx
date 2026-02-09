import { useRef, useMemo, useState } from 'react';
import { Download, Printer, X, Loader2 } from 'lucide-react';
import { API_BASE_URL } from '../lib/config';

interface ProductInfo {
    productId?: string;
    tradeName: string;
    name?: string;
    commonName?: string;
    cibRegNo?: string;
    cibDateOfIssue?: string;
    mfgLicenseNo?: string;
    mfgLicenseDateOfIssue?: string;
    manufacturerName?: string;
    marketedBySection?: string;
    isOwnManufacture?: boolean;
    mfgUnit?: {
        name: string;
        licenceNo: string;
        address?: string;
        dateOfIssue?: string;
        validUpto?: string;
        licensingAuthority?: string;
    };
}

interface DealerInfo {
    firmName: string;
    name: string;
    proprietor?: string;
    address?: string;
    phone?: string;
    email?: string;
    licenseNo?: string;
    licenseIssueDate?: string;
    licenseValidUntil?: string;
    premisesAddress?: string;
    districtName?: string;
}

interface CertificateRequest {
    _id: string;
    requestNo: string;
    dealer: DealerInfo;
    territory: {
        stateName: string;
        districtName: string;
    };
    products: ProductInfo[];
    validity: {
        from: string;
        until: string;
    };
    approvals: Array<{
        stage: string;
        approver: { name: string };
        decision: string;
        timestamp: string;
    }>;
    createdAt: string;
}

interface CertificatePreviewProps {
    request: CertificateRequest;
    onClose: () => void;
}

const COMPANY_NAME = "AMAR AGRI SCIENCE PVT LTD";
const COMPANY_ADDRESS = "Amar Agri Science Pvt Ltd, Road No. 12, Banjara Hills, Hyderabad, Telangana - 500034. Tel. 040-23547532";
const FACTORY_ADDRESS = "Plot No. 45, IDA Jeedimetla, Hyderabad - 500055, Telangana";

export function CertificatePreview({ request, onClose }: CertificatePreviewProps) {
    const printRef = useRef<HTMLDivElement>(null);
    const [pdfLoading, setPdfLoading] = useState(false);

    const formatDate = (dateStr: string) => {
        if (!dateStr) return 'N/A';
        return new Date(dateStr).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    // Group products by manufacturer for Table 1 and Table 2
    const { manufacturers, productSections } = useMemo(() => {
        const mfgMap = new Map<string, {
            name: string;
            address: string;
            licenseNo: string;
            dateOfIssue: string;
            validUpto: string;
            authority: string;
            products: ProductInfo[];
            productIndices: number[];
        }>();

        // Group products by manufacturer
        request.products.forEach((product, idx) => {
            const mfgName = product.manufacturerName || product.mfgUnit?.name || 'Unknown Manufacturer';
            const existing = mfgMap.get(mfgName);

            if (existing) {
                existing.products.push(product);
                existing.productIndices.push(idx + 1);
            } else {
                mfgMap.set(mfgName, {
                    name: mfgName,
                    address: product.mfgUnit?.address || '',
                    licenseNo: product.mfgUnit?.licenceNo || product.mfgLicenseNo || 'N/A',
                    dateOfIssue: product.mfgUnit?.dateOfIssue || '',
                    validUpto: product.mfgUnit?.validUpto || '',
                    authority: product.mfgUnit?.licensingAuthority || 'Commissioner of Agriculture',
                    products: [product],
                    productIndices: [idx + 1]
                });
            }
        });

        // Convert to arrays
        const manufacturers: Array<{
            serialNo: number;
            productRange: string;
            name: string;
            address: string;
            licenseNo: string;
            dateOfIssue: string;
            validUpto: string;
            authority: string;
        }> = [];

        const productSections: Array<{
            header: string;
            products: Array<{
                sl: number;
                commonName: string;
                tradeName: string;
                cib: string;
                mfgLic: string;
            }>;
        }> = [];

        let mfgIndex = 0;
        mfgMap.forEach((mfg) => {
            mfgIndex++;

            // Generate product range string
            const indices = mfg.productIndices;
            let productRange = '';
            if (indices.length === 1) {
                productRange = `Products SL. No: ${indices[0]}`;
            } else {
                productRange = `Products SL. No: ${indices[0]}-${indices[indices.length - 1]} Listed below`;
            }

            manufacturers.push({
                serialNo: mfgIndex,
                productRange,
                name: mfg.name,
                address: mfg.address,
                licenseNo: mfg.licenseNo,
                dateOfIssue: mfg.dateOfIssue,
                validUpto: mfg.validUpto,
                authority: mfg.authority
            });

            // Create product section header
            const isOwn = mfg.products[0]?.isOwnManufacture;
            const sectionHeader = isOwn
                ? `List of products manufactured and marketed by M/S. ${COMPANY_NAME}`
                : `List of products manufactured by M/S. ${mfg.name} and marketed by M/S. ${COMPANY_NAME}`;

            productSections.push({
                header: mfg.products[0]?.marketedBySection || sectionHeader,
                products: mfg.products.map((p, pIdx) => ({
                    sl: mfg.productIndices[pIdx],
                    commonName: p.commonName || p.name || '',
                    tradeName: p.tradeName,
                    cib: `${p.cibRegNo || 'N/A'} & ${p.cibDateOfIssue ? formatDate(p.cibDateOfIssue) : 'N/A'}`,
                    mfgLic: `${p.mfgLicenseNo || mfg.licenseNo} & ${p.mfgLicenseDateOfIssue ? formatDate(p.mfgLicenseDateOfIssue) : mfg.dateOfIssue || 'N/A'}`
                }))
            });
        });

        return { manufacturers, productSections };
    }, [request.products]);

    // Fetch PDF from API and print
    const handlePrint = async () => {
        try {
            setPdfLoading(true);
            const response = await fetch(`${API_BASE_URL}/requests/${request._id}/certificate`);

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to generate certificate');
            }

            const blob = await response.blob();
            const url = URL.createObjectURL(blob);

            // Open PDF in new window for printing
            const printWindow = window.open(url, '_blank');
            if (printWindow) {
                printWindow.onload = () => {
                    printWindow.print();
                };
            }
        } catch (error: any) {
            alert('Print failed: ' + (error.message || 'Unknown error'));
        } finally {
            setPdfLoading(false);
        }
    };

    // Fetch PDF from API and download
    const handleDownload = async () => {
        try {
            setPdfLoading(true);
            const response = await fetch(`${API_BASE_URL}/requests/${request._id}/certificate`);

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to generate certificate');
            }

            const blob = await response.blob();
            const url = URL.createObjectURL(blob);

            const a = document.createElement('a');
            a.href = url;
            a.download = `Principal_Certificate_${request.requestNo}.pdf`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (error: any) {
            alert('Download failed: ' + (error.message || 'Unknown error'));
        } finally {
            setPdfLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl max-w-5xl w-full max-h-[95vh] flex flex-col">
                {/* Header */}
                <div className="flex justify-between items-center p-4 border-b bg-gray-50 rounded-t-xl">
                    <div>
                        <h2 className="text-lg font-semibold">Principal Certificate Preview</h2>
                        <p className="text-sm text-gray-500">
                            {request.requestNo} - {request.products.length} product(s) selected
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={handlePrint}
                            disabled={pdfLoading}
                            className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {pdfLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Printer className="w-4 h-4" />}
                            Print
                        </button>
                        <button
                            onClick={handleDownload}
                            disabled={pdfLoading}
                            className="flex items-center gap-2 px-3 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {pdfLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                            Download
                        </button>
                        <button
                            onClick={onClose}
                            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Certificate Content */}
                <div className="flex-1 overflow-y-auto p-6 bg-gray-100">
                    <div
                        ref={printRef}
                        className="bg-white shadow-lg mx-auto max-w-[210mm] p-[10mm]"
                        style={{ fontFamily: "'Times New Roman', serif", fontSize: '10pt', lineHeight: '1.3' }}
                    >
                        {/* Header Section */}
                        <div className="text-center mb-2">
                            <p className="text-[10pt] font-bold">APPENDIX</p>
                            <h1 className="text-[14pt] font-bold underline my-1">Principal Certificate</h1>
                            <p className="text-[9pt] italic">(See clause (i) Sub-rule (4A) of rule 10)</p>
                            <h2 className="text-[12pt] font-bold mt-2">{COMPANY_NAME}</h2>
                        </div>

                        <div className="text-[9pt] mb-2">
                            <p><strong>Registered Office:</strong> {COMPANY_ADDRESS}</p>
                            <p><strong>Factory:</strong> {FACTORY_ADDRESS}</p>
                        </div>

                        <p className="text-[10pt] mb-2">
                            <strong>No:</strong> {request.requestNo} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                            <strong>Date:</strong> {formatDate(request.createdAt)}
                        </p>

                        <p className="text-[10pt] mb-2">
                            We Manufacture the following insecticide(s) as per the details given below:
                        </p>

                        {/* TABLE 1: Manufacturing Premises - Dynamic based on selected products */}
                        <table className="w-full border-collapse text-[9pt] mb-3">
                            <thead>
                                <tr className="bg-gray-100">
                                    <th className="border border-black p-1 w-10 text-center">SI. No.</th>
                                    <th className="border border-black p-1">Name of the Insecticide<br /><span className="font-normal text-[8pt]">(Mention Trade Name, if any, in parenthesis)</span></th>
                                    <th className="border border-black p-1">Address of the Manufacturing Premises</th>
                                    <th className="border border-black p-1 w-20">Licence No.</th>
                                    <th className="border border-black p-1 w-16">Date of Issue</th>
                                    <th className="border border-black p-1 w-16">Valid Upto</th>
                                    <th className="border border-black p-1">Name & Address of Licencing Authority</th>
                                </tr>
                            </thead>
                            <tbody>
                                {manufacturers.map((mfg) => (
                                    <tr key={mfg.serialNo}>
                                        <td className="border border-black p-1 text-center">{mfg.serialNo}.</td>
                                        <td className="border border-black p-1">{mfg.productRange}</td>
                                        <td className="border border-black p-1">{mfg.name}<br />{mfg.address}</td>
                                        <td className="border border-black p-1 text-[8pt]">{mfg.licenseNo}</td>
                                        <td className="border border-black p-1 text-[8pt]">{mfg.dateOfIssue}</td>
                                        <td className="border border-black p-1 text-[8pt]">{mfg.validUpto}</td>
                                        <td className="border border-black p-1 text-[8pt]">{mfg.authority}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <p className="text-[10pt] mb-2">
                            We hereby authorize M/S. <strong>{request.dealer.firmName}</strong> to Sell, stock, exhibit for sale, or distribute following insecticides, manufactured by us, in wholesale or retail in the Taluka / District / State as detailed below.
                        </p>

                        {/* TABLE 2: Product Details - Dynamic based on selected products */}
                        <table className="w-full border-collapse text-[9pt] mb-3">
                            <thead>
                                <tr className="bg-gray-100">
                                    <th className="border border-black p-1 w-10 text-center">SL. No.</th>
                                    <th className="border border-black p-1">Common Name of the Insecticide<br /><span className="font-normal text-[8pt]">(Mention Trade Name if any in Parenthesis)</span></th>
                                    <th className="border border-black p-1">CIB Registration No. and Date of Issue</th>
                                    <th className="border border-black p-1">Mfg. Lic. No. & Date of Issue</th>
                                    <th className="border border-black p-1">Name of Taluka & District</th>
                                </tr>
                            </thead>
                            <tbody>
                                {productSections.map((section, sIdx) => (
                                    <>
                                        <tr key={`section-${sIdx}`}>
                                            <td colSpan={5} className="border border-black p-1 bg-gray-100 font-bold text-[9pt]">
                                                {section.header}
                                            </td>
                                        </tr>
                                        {section.products.map((prod, pIdx) => (
                                            <tr key={`prod-${sIdx}-${pIdx}`}>
                                                <td className="border border-black p-1 text-center">{prod.sl}</td>
                                                <td className="border border-black p-1">{prod.commonName}<br />({prod.tradeName})</td>
                                                <td className="border border-black p-1 text-[8pt]">{prod.cib}</td>
                                                <td className="border border-black p-1 text-[8pt]">{prod.mfgLic}</td>
                                                {pIdx === 0 && (
                                                    <td rowSpan={section.products.length} className="border border-black p-1 text-[8pt]">
                                                        All Taluka and District of {request.territory.stateName}
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </>
                                ))}
                            </tbody>
                        </table>

                        <p className="text-[10pt] mb-1">The above mentioned dealer shall obtain the above-detailed insecticides</p>
                        <p className="text-[10pt] mb-1"><strong>Directly from us:</strong> {COMPANY_NAME}</p>
                        <p className="text-[10pt] mb-2"><strong>From the following distributor(s):</strong></p>

                        {/* TABLE 3: Distributor Details */}
                        <table className="w-full border-collapse text-[9pt] mb-3">
                            <thead>
                                <tr className="bg-gray-100">
                                    <th className="border border-black p-1 w-10 text-center">Sl. No.</th>
                                    <th className="border border-black p-1">Name of Distributor(s)</th>
                                    <th className="border border-black p-1">Complete Address, Phone No. & Email</th>
                                    <th className="border border-black p-1">License Number and Date</th>
                                    <th className="border border-black p-1 w-16">Validity</th>
                                    <th className="border border-black p-1">Premises Address</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td className="border border-black p-1 text-center">1</td>
                                    <td className="border border-black p-1">{request.dealer.firmName}</td>
                                    <td className="border border-black p-1 text-[8pt]">
                                        {request.dealer.address}<br />
                                        Phone: {request.dealer.phone || 'N/A'}<br />
                                        Email: {request.dealer.email || 'N/A'}
                                    </td>
                                    <td className="border border-black p-1 text-[8pt]">
                                        {request.dealer.licenseNo || 'N/A'}<br />
                                        {request.dealer.licenseIssueDate ? formatDate(request.dealer.licenseIssueDate) : ''}
                                    </td>
                                    <td className="border border-black p-1 text-[8pt]">
                                        {request.dealer.licenseValidUntil ? formatDate(request.dealer.licenseValidUntil) : 'N/A'}
                                    </td>
                                    <td className="border border-black p-1 text-[8pt]">
                                        {request.dealer.premisesAddress || request.dealer.address}
                                    </td>
                                </tr>
                            </tbody>
                        </table>

                        {/* Terms and Conditions */}
                        <div className="text-[9pt] space-y-2 mb-3">
                            <p>The Dealer to whom this principal certificate has been issued shall procure above-detailed insecticides from the above mentioned distributor. In the event of procuring these insecticides from any other distributor, this certificate shall become null and void.</p>
                            <p>Before issuing this certificate, we certify that we have inspected and ensured that the above-mentioned distributor / dealer have adequate space and facilities to stock safely above-detailed insecticides and to maintain their quality on shelf.</p>
                            <p>This certificate has been issued to enable the distributor/dealer obtain licence to sell, stock or exhibit for sale or distribute the above-detailed insecticides, and is valid up to <strong>{formatDate(request.validity.until)}</strong>.</p>
                        </div>

                        {/* Signature Section */}
                        <div className="flex justify-between mt-6">
                            <div className="text-[10pt]">
                                <p><strong>Date:</strong> {formatDate(request.createdAt)}</p>
                                <p><strong>Place:</strong> Hyderabad</p>
                            </div>
                            <div className="text-right">
                                <div className="border-t border-black w-40 ml-auto mt-8 pt-1 text-[9pt] text-center">
                                    Signature with company seal
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="text-[9pt] mt-4 pt-2 border-t border-gray-300">
                            <p><strong>To,</strong><br />{request.dealer.firmName}<br />{request.dealer.address}</p>
                            <p className="mt-2"><strong>Copy for information to:</strong><br />The Licensing Officer, Commissioner of Agriculture, {request.territory.stateName}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
