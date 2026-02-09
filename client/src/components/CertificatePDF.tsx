import React from 'react';
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';

// Register Times New Roman font
Font.register({
    family: 'Times-Roman',
    src: 'https://cdn.jsdelivr.net/npm/@canvas-fonts/times-new-roman@1.0.4/Times%20New%20Roman.ttf',
});

const styles = StyleSheet.create({
    page: {
        padding: 50,
        fontFamily: 'Times-Roman',
        fontSize: 10,
        lineHeight: 1.4,
    },
    // Header styles
    headerSection: {
        textAlign: 'center',
        marginBottom: 15,
    },
    appendixLabel: {
        fontSize: 10,
        marginBottom: 8,
    },
    mainTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        textDecoration: 'underline',
        marginBottom: 6,
    },
    clauseText: {
        fontSize: 9,
        fontStyle: 'italic',
        marginBottom: 8,
    },
    companyName: {
        fontSize: 12,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    headerLine: {
        borderBottomWidth: 2,
        borderBottomColor: '#000',
        marginBottom: 12,
    },
    companyInfo: {
        fontSize: 9,
        marginBottom: 15,
        lineHeight: 1.5,
    },
    bold: {
        fontWeight: 'bold',
    },
    // Section styles
    sectionTitle: {
        fontSize: 11,
        fontWeight: 'bold',
        textDecoration: 'underline',
        marginTop: 15,
        marginBottom: 8,
    },
    sectionText: {
        fontSize: 10,
        marginBottom: 10,
        textAlign: 'justify',
    },
    // Table styles
    table: {
        width: '100%',
        marginTop: 8,
        marginBottom: 12,
    },
    tableRow: {
        flexDirection: 'row',
        borderBottomWidth: 0.5,
        borderBottomColor: '#000',
    },
    tableRowNoBorder: {
        flexDirection: 'row',
    },
    tableHeader: {
        backgroundColor: '#e8e8e8',
        fontWeight: 'bold',
    },
    tableCell: {
        padding: 4,
        borderRightWidth: 0.5,
        borderRightColor: '#000',
        borderLeftWidth: 0.5,
        borderLeftColor: '#000',
        fontSize: 8,
    },
    tableCellLast: {
        borderRightWidth: 0.5,
    },
    tableCellCenter: {
        textAlign: 'center',
    },
    // Section 1 table columns
    s1ColSno: { width: '6%' },
    s1ColProduct: { width: '18%' },
    s1ColAddress: { width: '26%' },
    s1ColLicense: { width: '18%' },
    s1ColDate: { width: '12%' },
    s1ColAuthority: { width: '20%' },
    // Section 2 table columns
    s2ColSno: { width: '8%' },
    s2ColProduct: { width: '28%' },
    s2ColReg: { width: '28%' },
    s2ColLic: { width: '20%' },
    s2ColTerritory: { width: '16%' },
    // Section 3 table columns
    s3ColSno: { width: '6%' },
    s3ColName: { width: '16%' },
    s3ColAddress: { width: '24%' },
    s3ColLicense: { width: '18%' },
    s3ColValidity: { width: '12%' },
    s3ColStorage: { width: '24%' },
    // Category header
    categoryHeader: {
        backgroundColor: '#d9d9d9',
        textAlign: 'center',
        fontWeight: 'bold',
        padding: 4,
        borderWidth: 0.5,
        borderColor: '#000',
    },
    // Certification box
    certBox: {
        borderWidth: 0.5,
        borderColor: '#000',
        padding: 10,
        backgroundColor: '#f9f9f9',
        marginTop: 10,
        marginBottom: 15,
    },
    // Signature section
    signatureSection: {
        marginTop: 25,
        alignItems: 'flex-end',
    },
    signatureLine: {
        borderTopWidth: 0.5,
        borderTopColor: '#000',
        width: 150,
        marginTop: 40,
        marginBottom: 5,
    },
    // Footer section
    footerSection: {
        marginTop: 20,
        borderTopWidth: 0.5,
        borderTopColor: '#000',
        paddingTop: 10,
    },
    // Indent
    indent: {
        marginLeft: 20,
    },
    // Page break helper
    pageBreak: {
        marginTop: 20,
    },
    // Top border for first row
    tableTopBorder: {
        borderTopWidth: 0.5,
        borderTopColor: '#000',
    },
});

interface Product {
    _id: string;
    tradeName: string;
    description?: string;
    registrationNo: string;
    premiseLocationName: string;
    validUntil: string;
}

interface Distributor {
    _id: string;
    name: string;
    officeAddress: string;
    stockingAddress?: string;
    licenseNo: string;
    licenseDate?: string;
    district: string;
}

interface ManufacturingPremise {
    locationName: string;
    address: string;
    licenseNo: string;
}

interface Manufacturer {
    _id: string;
    name: string;
    regdOffice: string;
    localOffice: string;
    manufacturingPremises: ManufacturingPremise[];
}

interface CertificateData {
    referenceNo: string;
    manufacturer: Manufacturer;
    distributors: Distributor[];
    products: Product[];
    status: 'draft' | 'pending' | 'approved';
    generatedAt: string;
}

export const CertificatePDF: React.FC<{ data: CertificateData }> = ({ data }) => {
    const formatDate = (dateStr: string) => {
        if (!dateStr) return '-';
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        });
    };

    const getPremiseByProduct = (locationName: string): ManufacturingPremise | undefined => {
        return data.manufacturer.manufacturingPremises.find(
            (p) => p.locationName === locationName
        );
    };

    const currentDate = formatDate(data.generatedAt || new Date().toISOString());

    return (
        <Document>
            {/* Page 1: Header + Section 1 */}
            <Page size="A4" style={styles.page}>
                {/* Header Section */}
                <View style={styles.headerSection}>
                    <Text style={styles.appendixLabel}>APPENDIX</Text>
                    <Text style={styles.mainTitle}>PRINCIPAL CERTIFICATE</Text>
                    <Text style={styles.clauseText}>(See clause (i) Sub-rule (4A) of rule 10)</Text>
                    <Text style={styles.companyName}>{data.manufacturer.name.toUpperCase()}</Text>
                </View>

                <View style={styles.headerLine} />

                {/* Company Information */}
                <View style={styles.companyInfo}>
                    <Text>
                        <Text style={styles.bold}>Registered Office:</Text> {data.manufacturer.regdOffice}
                    </Text>
                    <Text>
                        <Text style={styles.bold}>Local Office:</Text> {data.manufacturer.localOffice}
                    </Text>
                    {data.manufacturer.manufacturingPremises.length > 0 && (
                        <Text>
                            <Text style={styles.bold}>Factory:</Text> {data.manufacturer.manufacturingPremises[0].address}
                        </Text>
                    )}
                </View>

                {/* Section 1: Manufacturing Details */}
                <Text style={styles.sectionTitle}>1. MANUFACTURING DETAILS</Text>
                <Text style={styles.sectionText}>
                    We manufacture the following insecticide(s) as per the details given below:
                </Text>

                <View style={styles.table}>
                    {/* Table Header */}
                    <View style={[styles.tableRow, styles.tableHeader, styles.tableTopBorder]}>
                        <Text style={[styles.tableCell, styles.s1ColSno, styles.tableCellCenter]}>S.No.</Text>
                        <Text style={[styles.tableCell, styles.s1ColProduct]}>Name of Insecticide</Text>
                        <Text style={[styles.tableCell, styles.s1ColAddress]}>Address of Manufacturing Premises</Text>
                        <Text style={[styles.tableCell, styles.s1ColLicense]}>License No.</Text>
                        <Text style={[styles.tableCell, styles.s1ColDate, styles.tableCellCenter]}>Date of Issue</Text>
                        <Text style={[styles.tableCell, styles.s1ColAuthority, styles.tableCellLast]}>Licensing Authority</Text>
                    </View>

                    {/* Table Body - Group by premise */}
                    {data.manufacturer.manufacturingPremises.map((premise, pIndex) => {
                        const premiseProducts = data.products.filter(p => p.premiseLocationName === premise.locationName);
                        if (premiseProducts.length === 0) return null;
                        return (
                            <View key={pIndex} style={styles.tableRow}>
                                <Text style={[styles.tableCell, styles.s1ColSno, styles.tableCellCenter]}>{pIndex + 1}</Text>
                                <Text style={[styles.tableCell, styles.s1ColProduct]}>
                                    {premiseProducts.map(p => p.tradeName).join(', ')}
                                </Text>
                                <Text style={[styles.tableCell, styles.s1ColAddress]}>
                                    {data.manufacturer.name}, {premise.address}
                                </Text>
                                <Text style={[styles.tableCell, styles.s1ColLicense]}>{premise.licenseNo}</Text>
                                <Text style={[styles.tableCell, styles.s1ColDate, styles.tableCellCenter]}>-</Text>
                                <Text style={[styles.tableCell, styles.s1ColAuthority, styles.tableCellLast]}>
                                    Commissioner of Agriculture
                                </Text>
                            </View>
                        );
                    })}
                </View>

                {/* Section 2: Authorization for Distribution */}
                <Text style={styles.sectionTitle}>2. AUTHORIZATION FOR DISTRIBUTION</Text>
                <Text style={styles.sectionText}>
                    We hereby authorize the following dealers to sell, stock, exhibit for sale, or distribute
                    the following insecticides, manufactured by us, in wholesale or retail in all Talukas and
                    Districts of Karnataka as detailed below:
                </Text>

                <View style={styles.table}>
                    {/* Category Header */}
                    <View style={styles.categoryHeader}>
                        <Text>List of Products Manufactured and Marketed by M/S. {data.manufacturer.name}</Text>
                    </View>

                    {/* Table Header */}
                    <View style={[styles.tableRow, styles.tableHeader]}>
                        <Text style={[styles.tableCell, styles.s2ColSno, styles.tableCellCenter]}>SL. No.</Text>
                        <Text style={[styles.tableCell, styles.s2ColProduct]}>Common Name of Insecticide (Trade Name)</Text>
                        <Text style={[styles.tableCell, styles.s2ColReg]}>CIB Registration No. and Date</Text>
                        <Text style={[styles.tableCell, styles.s2ColLic]}>Mfg. Lic. No. & Date</Text>
                        <Text style={[styles.tableCell, styles.s2ColTerritory, styles.tableCellLast, styles.tableCellCenter]}>Territory</Text>
                    </View>

                    {/* Table Body */}
                    {data.products.map((product, index) => {
                        const premise = getPremiseByProduct(product.premiseLocationName);
                        return (
                            <View key={product._id} style={styles.tableRow}>
                                <Text style={[styles.tableCell, styles.s2ColSno, styles.tableCellCenter]}>{index + 1}</Text>
                                <Text style={[styles.tableCell, styles.s2ColProduct]}>{product.tradeName}</Text>
                                <Text style={[styles.tableCell, styles.s2ColReg]}>
                                    {product.registrationNo}{'\n'}Valid Until: {formatDate(product.validUntil)}
                                </Text>
                                <Text style={[styles.tableCell, styles.s2ColLic]}>
                                    {premise?.licenseNo || '-'}
                                </Text>
                                <Text style={[styles.tableCell, styles.s2ColTerritory, styles.tableCellLast, styles.tableCellCenter]}>
                                    {index === 0 ? 'All Talukas and Districts of Karnataka' : ''}
                                </Text>
                            </View>
                        );
                    })}
                </View>
            </Page>

            {/* Page 2: Section 3-6 */}
            <Page size="A4" style={styles.page}>
                {/* Section 3: Authorized Distributors */}
                <Text style={styles.sectionTitle}>3. AUTHORIZED DISTRIBUTORS</Text>
                <Text style={styles.sectionText}>
                    The above-mentioned dealer shall obtain the above-detailed insecticides:
                </Text>
                <View style={styles.indent}>
                    <Text style={styles.sectionText}>
                        <Text style={styles.bold}>a)</Text> Directly from us: {data.manufacturer.name}
                    </Text>
                    <Text style={styles.sectionText}>
                        <Text style={styles.bold}>b)</Text> From the following distributor(s):
                    </Text>
                </View>

                <View style={styles.table}>
                    {/* Table Header */}
                    <View style={[styles.tableRow, styles.tableHeader, styles.tableTopBorder]}>
                        <Text style={[styles.tableCell, styles.s3ColSno, styles.tableCellCenter]}>SL. No.</Text>
                        <Text style={[styles.tableCell, styles.s3ColName]}>Name of Distributor(s)</Text>
                        <Text style={[styles.tableCell, styles.s3ColAddress]}>Complete Address</Text>
                        <Text style={[styles.tableCell, styles.s3ColLicense]}>License Number and Date</Text>
                        <Text style={[styles.tableCell, styles.s3ColValidity, styles.tableCellCenter]}>Date of Validity</Text>
                        <Text style={[styles.tableCell, styles.s3ColStorage, styles.tableCellLast]}>Storage Premises Address</Text>
                    </View>

                    {/* Table Body */}
                    {data.distributors.map((dist, index) => (
                        <View key={dist._id} style={styles.tableRow}>
                            <Text style={[styles.tableCell, styles.s3ColSno, styles.tableCellCenter]}>{index + 1}</Text>
                            <Text style={[styles.tableCell, styles.s3ColName]}>{dist.name}</Text>
                            <Text style={[styles.tableCell, styles.s3ColAddress]}>{dist.officeAddress}</Text>
                            <Text style={[styles.tableCell, styles.s3ColLicense]}>
                                {dist.licenseNo}{'\n'}Date: {formatDate(dist.licenseDate || '')}
                            </Text>
                            <Text style={[styles.tableCell, styles.s3ColValidity, styles.tableCellCenter]}>-</Text>
                            <Text style={[styles.tableCell, styles.s3ColStorage, styles.tableCellLast]}>
                                {dist.stockingAddress || dist.officeAddress}
                            </Text>
                        </View>
                    ))}
                </View>

                {/* Section 4: Procurement Conditions */}
                <Text style={styles.sectionTitle}>4. PROCUREMENT CONDITIONS</Text>
                <Text style={styles.sectionText}>
                    The Dealer to whom this principal certificate has been issued shall procure the above-detailed
                    insecticides from the above-mentioned distributor. In the event of procuring these insecticides
                    from any other distributor, this certificate shall become null and void.
                </Text>

                <View style={styles.certBox}>
                    <Text style={{ fontSize: 9, textAlign: 'justify' }}>
                        Before issuing this certificate, we certify that we have inspected and ensured that the
                        above-mentioned distributor/dealer have adequate space and facilities to stock safely
                        above-detailed insecticides and to maintain their quality on shelf and have obtained an
                        undertaking to the effect that the insecticide(s) shall be stocked accordingly to maintain
                        their quality on shelf under every circumstances.
                    </Text>
                </View>

                {/* Section 5: Validity and Purpose */}
                <Text style={styles.sectionTitle}>5. VALIDITY AND PURPOSE</Text>
                <Text style={styles.sectionText}>
                    This certificate has been issued to enable the distributor/dealer to obtain licence to sell,
                    stock or exhibit for sale or distribute the above-detailed insecticides, including those for
                    stocking and use for commercial pest control operations, and is valid up to as per Annexure.
                </Text>

                {/* Section 6: Revocation */}
                <Text style={styles.sectionTitle}>6. IN CASE OF REVOCATION/CANCELLATION</Text>
                <Text style={styles.sectionText}>
                    _________________________________ (Date of Validity)
                </Text>

                {/* Signature Section */}
                <View style={styles.signatureSection}>
                    <Text><Text style={styles.bold}>Date:</Text> {currentDate}</Text>
                    <Text><Text style={styles.bold}>Place:</Text> Hyderabad</Text>
                    <View style={styles.signatureLine} />
                    <Text>Signature with Company Seal</Text>
                </View>

                {/* Footer Section */}
                <View style={styles.footerSection}>
                    <Text style={styles.bold}>To:</Text>
                    <Text style={{ marginBottom: 10 }}>
                        {data.distributors.length > 0
                            ? `${data.distributors[0].name}, ${data.distributors[0].officeAddress}`
                            : 'Name and Address of Distributor/Dealer'
                        }
                    </Text>

                    <Text style={styles.bold}>Copy for Information to:</Text>
                    <Text>The Licensing Officer</Text>
                    <Text style={{ marginBottom: 15 }}>
                        {data.distributors.length > 0
                            ? `M/S ${data.distributors[0].name}, ${data.distributors[0].officeAddress}`
                            : 'M/S (the distributor and his address)'
                        }
                    </Text>

                    <View style={[styles.signatureSection, { marginTop: 10 }]}>
                        <View style={styles.signatureLine} />
                        <Text>Signature with Company's Seal</Text>
                    </View>
                </View>
            </Page>
        </Document>
    );
};

export default CertificatePDF;
