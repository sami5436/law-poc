"""Generate sample legal documents for testing the RAG system."""
import os

UPLOAD_DIR = "./uploads"

# Client Alpha (id=4) documents
client1_docs = {
    "employment_agreement_alpha.txt": """EMPLOYMENT AGREEMENT

This Employment Agreement ("Agreement") is entered into as of January 15, 2024, by and between Alpha Technologies Inc., a Delaware corporation ("Company"), and James Richardson ("Employee").

1. POSITION AND DUTIES
Employee shall serve as Senior Software Engineer. Employee shall report to the Chief Technology Officer and shall perform duties as reasonably assigned, including software development, code review, and technical architecture decisions.

2. COMPENSATION
Base Salary: Employee shall receive an annual base salary of $185,000, payable in accordance with the Company's standard payroll schedule.
Signing Bonus: Employee shall receive a one-time signing bonus of $25,000, payable within 30 days of the start date.
Annual Bonus: Employee shall be eligible for an annual performance bonus of up to 20% of base salary.

3. EQUITY COMPENSATION
Stock Options: Employee shall be granted options to purchase 50,000 shares of Company common stock at the fair market value on the date of grant. Options shall vest over four years with a one-year cliff.

4. BENEFITS
Employee shall be entitled to participate in all benefit plans available to similarly situated employees, including health insurance, dental, vision, 401(k) with 4% company match, and flexible spending accounts.

5. TERMINATION
Either party may terminate this Agreement at any time with 30 days written notice. Upon termination without cause, Employee shall receive 3 months severance pay.

6. NON-COMPETE
Employee agrees not to engage in competing business activities within a 50-mile radius for a period of 12 months following termination of employment.

7. CONFIDENTIALITY
Employee agrees to maintain the confidentiality of all proprietary information, trade secrets, and business strategies of the Company during and after employment.

8. INTELLECTUAL PROPERTY
All work product, inventions, and intellectual property created during employment shall be the exclusive property of the Company.

Signed: Alpha Technologies Inc.
By: Sarah Mitchell, CEO
Date: January 15, 2024

Signed: James Richardson
Date: January 15, 2024
""",

    "lease_agreement_alpha.txt": """COMMERCIAL LEASE AGREEMENT

This Lease Agreement is made on March 1, 2024, between Downtown Properties LLC ("Landlord") and Alpha Technologies Inc. ("Tenant").

PREMISES
The Landlord agrees to lease to Tenant the commercial office space located at 500 Innovation Drive, Suite 400, San Francisco, CA 94105, comprising approximately 5,000 square feet of office space.

TERM
The lease term shall commence on April 1, 2024 and expire on March 31, 2027 (36 months). Tenant shall have the option to renew for two additional 24-month terms upon 90 days written notice.

RENT
Monthly base rent: $22,500 (equivalent to $54 per square foot annually).
Rent shall increase by 3% annually on each anniversary of the commencement date.
Year 1: $22,500/month ($270,000/year)
Year 2: $23,175/month ($278,100/year)
Year 3: $23,870/month ($286,440/year)

SECURITY DEPOSIT
Tenant shall provide a security deposit equal to two months' rent ($45,000) upon execution of this lease.

PERMITTED USE
The premises shall be used exclusively for technology company offices, including software development, business operations, and related lawful purposes.

MAINTENANCE AND REPAIRS
Landlord shall be responsible for structural repairs, roof, exterior walls, and common area maintenance.
Tenant shall be responsible for interior maintenance, including HVAC filters, plumbing fixtures, and cosmetic upkeep.

INSURANCE
Tenant shall maintain commercial general liability insurance with minimum coverage of $2,000,000 per occurrence and $5,000,000 aggregate, naming Landlord as additional insured.

IMPROVEMENTS
Tenant may make non-structural improvements with Landlord's prior written consent. Landlord agrees to provide a tenant improvement allowance of $75,000 for initial buildout.

PARKING
Tenant shall have access to 25 designated parking spaces in the building garage at no additional cost.

EARLY TERMINATION
Tenant may terminate this lease early with 6 months written notice and payment of an early termination fee equal to 4 months' rent.

Signed by both parties on March 1, 2024.
""",

    "nda_alpha_vendor.txt": """NON-DISCLOSURE AGREEMENT

This Non-Disclosure Agreement ("NDA") is entered into as of February 10, 2024.

PARTIES:
Disclosing Party: Alpha Technologies Inc. ("Alpha")
Receiving Party: CloudServe Solutions LLC ("CloudServe")

PURPOSE
The parties wish to explore a potential business relationship regarding cloud infrastructure services, and in connection with this evaluation, Alpha may disclose certain confidential information to CloudServe.

DEFINITION OF CONFIDENTIAL INFORMATION
"Confidential Information" includes all non-public information disclosed by Alpha to CloudServe, including but not limited to:
- Software source code and architecture
- Customer data and databases
- Business plans and financial projections
- Product roadmaps and feature specifications
- Technical specifications and API documentation
- Employee information and organizational structure
- Pricing models and contract terms

OBLIGATIONS
CloudServe agrees to:
1. Use Confidential Information solely for evaluating the proposed business relationship
2. Not disclose Confidential Information to any third party without prior written consent
3. Limit access to Confidential Information to employees with a need to know
4. Protect Confidential Information with at least the same degree of care used to protect its own confidential information
5. Promptly notify Alpha of any unauthorized disclosure or use

EXCLUSIONS
This Agreement does not apply to information that:
- Is or becomes publicly available through no fault of CloudServe
- Was known to CloudServe prior to disclosure
- Is independently developed by CloudServe without use of Confidential Information
- Is disclosed pursuant to court order or legal requirement

TERM
This NDA shall remain in effect for 3 years from the date of execution. Obligations regarding trade secrets shall survive indefinitely.

RETURN OF MATERIALS
Upon termination or request, CloudServe shall return or destroy all Confidential Information and certify such destruction in writing.

REMEDIES
The parties acknowledge that breach of this NDA may cause irreparable harm, and Alpha shall be entitled to seek injunctive relief in addition to any other legal remedies.

GOVERNING LAW
This Agreement shall be governed by the laws of the State of California.

Signed: Alpha Technologies Inc.
By: Sarah Mitchell, CEO

Signed: CloudServe Solutions LLC
By: Robert Chen, Managing Director

Date: February 10, 2024
""",
}

# Client Beta (id=5) documents
client2_docs = {
    "merger_agreement_beta.txt": """MERGER AND ACQUISITION AGREEMENT

This Agreement and Plan of Merger ("Agreement") is entered into as of March 15, 2024.

PARTIES:
Acquirer: Beta Holdings Group, Inc., a New York corporation ("BHG")
Target: Riverside Manufacturing Co., a Pennsylvania corporation ("Riverside")

RECITALS
WHEREAS, BHG desires to acquire all outstanding shares of Riverside common stock;
WHEREAS, the Board of Directors of each company has approved this transaction;

ARTICLE I - THE MERGER
1.1 Riverside shall merge with and into BHG Acquisition Sub LLC, a wholly-owned subsidiary of BHG.
1.2 The effective time of the merger shall be upon filing the Certificate of Merger with the Secretary of State.

ARTICLE II - CONSIDERATION
2.1 Purchase Price: $47,500,000 (Forty-Seven Million Five Hundred Thousand Dollars)
2.2 Payment Structure:
    - $35,000,000 in cash at closing
    - $7,500,000 in BHG common stock (valued at $125 per share = 60,000 shares)
    - $5,000,000 held in escrow for 18 months for indemnification purposes

2.3 Each share of Riverside common stock shall be converted into the right to receive $475 per share.

ARTICLE III - REPRESENTATIONS AND WARRANTIES (RIVERSIDE)
3.1 Organization: Riverside is duly organized and in good standing in Pennsylvania.
3.2 Financial Statements: Riverside's audited financial statements for FY2021-2023 are accurate and prepared in accordance with GAAP.
3.3 Revenue: Riverside's annual revenue for FY2023 was $28,400,000.
3.4 EBITDA: Riverside's EBITDA for FY2023 was $6,200,000.
3.5 No Material Adverse Change since December 31, 2023.
3.6 Riverside has no pending litigation exceeding $100,000.
3.7 All material contracts have been disclosed.
3.8 Environmental compliance: Riverside is in compliance with all applicable environmental laws.

ARTICLE IV - CONDITIONS TO CLOSING
4.1 Hart-Scott-Rodino antitrust clearance
4.2 No material adverse change
4.3 Execution of employment agreements with key personnel
4.4 Third-party consents for material contracts
4.5 Satisfactory completion of environmental due diligence

ARTICLE V - INDEMNIFICATION
5.1 Riverside shareholders shall indemnify BHG for breaches of representations up to the escrow amount.
5.2 Claims must be made within 18 months of closing.
5.3 De minimis threshold: individual claims below $25,000 are excluded.
5.4 Basket: aggregate claims must exceed $250,000 before indemnification applies.

ARTICLE VI - TERMINATION
6.1 This Agreement may be terminated by mutual consent.
6.2 Either party may terminate if closing has not occurred within 120 days.
6.3 Termination fee of $1,425,000 (3% of purchase price) if terminated due to superior proposal.

ARTICLE VII - EMPLOYEE MATTERS
7.1 BHG shall offer employment to all Riverside employees for at least 12 months post-closing.
7.2 Employee benefits shall be substantially similar to current Riverside benefits.
7.3 Service credit shall be recognized for all purposes.

Executed as of March 15, 2024.

Beta Holdings Group, Inc.
By: Margaret Thompson, CEO

Riverside Manufacturing Co.
By: David Park, President
""",

    "ip_licensing_beta.txt": """INTELLECTUAL PROPERTY LICENSING AGREEMENT

Effective Date: January 20, 2024

PARTIES:
Licensor: Beta Holdings Group, Inc. ("BHG")
Licensee: Pacific Innovation Labs, Inc. ("PIL")

BACKGROUND
BHG owns certain patents, trademarks, and proprietary technology related to advanced manufacturing processes. PIL desires to obtain a license to use such intellectual property in its operations.

ARTICLE 1 - LICENSED IP
1.1 Patents:
    - US Patent No. 11,234,567: "Automated Quality Control System Using Machine Vision"
    - US Patent No. 11,345,678: "Energy-Efficient Industrial Process Optimization Method"
    - US Patent No. 11,456,789: "Smart Manufacturing Predictive Maintenance System"

1.2 Trademarks:
    - "SmartMfg" (Reg. No. 6,789,012)
    - "QualityFirst AI" (Reg. No. 6,890,123)

1.3 Trade Secrets and Know-How:
    - Manufacturing process specifications document MFG-2024-001
    - Quality control algorithms and training data
    - Predictive maintenance models and historical performance data

ARTICLE 2 - GRANT OF LICENSE
2.1 BHG grants PIL a non-exclusive, non-transferable license to use the Licensed IP within the Territory (United States and Canada).
2.2 PIL may use the Licensed IP solely for manufacturing automotive components.
2.3 PIL may not sublicense without prior written consent from BHG.

ARTICLE 3 - FINANCIAL TERMS
3.1 Upfront License Fee: $2,500,000 due within 30 days of execution
3.2 Running Royalty: 4.5% of net sales of licensed products
3.3 Minimum Annual Royalty: $500,000 per calendar year
3.4 Royalty payments due quarterly within 30 days of quarter end
3.5 PIL shall maintain accurate books and records subject to annual audit by BHG

ARTICLE 4 - TERM AND TERMINATION
4.1 Initial term: 5 years from Effective Date
4.2 Automatic renewal for successive 2-year terms unless terminated with 180 days notice
4.3 BHG may terminate for material breach if not cured within 60 days of notice
4.4 Upon termination, PIL shall cease all use of Licensed IP and return all materials

ARTICLE 5 - QUALITY CONTROL
5.1 PIL shall maintain quality standards as specified in Exhibit A
5.2 BHG shall have the right to inspect PIL's facilities with 15 days notice
5.3 PIL shall submit sample products for quality review semi-annually

ARTICLE 6 - INDEMNIFICATION
6.1 BHG warrants that the Licensed IP does not infringe any known third-party rights
6.2 BHG shall indemnify PIL against third-party IP infringement claims up to the total license fees paid
6.3 PIL shall indemnify BHG against claims arising from PIL's use of the Licensed IP

GOVERNING LAW: State of New York

Executed as of January 20, 2024.

Beta Holdings Group, Inc.
By: Margaret Thompson, CEO

Pacific Innovation Labs, Inc.
By: Kevin Nakamura, Chief Operating Officer
""",

    "settlement_agreement_beta.txt": """SETTLEMENT AGREEMENT AND MUTUAL RELEASE

This Settlement Agreement ("Agreement") is entered into as of April 5, 2024.

PARTIES:
Beta Holdings Group, Inc. ("BHG")
Vertex Supply Chain Corp. ("Vertex")

RECITALS
WHEREAS, a dispute has arisen between the parties regarding Contract No. VSC-2023-0447 for the supply of industrial components;
WHEREAS, BHG filed a complaint in the Superior Court of New York, Case No. 2024-CV-01234, alleging breach of contract and seeking damages of $3,200,000;
WHEREAS, Vertex filed counterclaims alleging wrongful termination of the supply agreement and seeking damages of $1,800,000;
WHEREAS, the parties desire to resolve all disputes without further litigation;

ARTICLE 1 - SETTLEMENT PAYMENT
1.1 Vertex shall pay BHG the total sum of $1,750,000 ("Settlement Amount").
1.2 Payment Schedule:
    - $750,000 within 10 business days of execution
    - $500,000 on or before July 1, 2024
    - $500,000 on or before October 1, 2024
1.3 Late payments shall accrue interest at 8% per annum.
1.4 If any installment is more than 15 days late, the entire remaining balance becomes immediately due.

ARTICLE 2 - MUTUAL RELEASE
2.1 BHG hereby releases Vertex from any and all claims arising from or related to Contract No. VSC-2023-0447.
2.2 Vertex hereby releases BHG from any and all claims arising from or related to the supply relationship and the termination thereof.
2.3 This release extends to all known and unknown claims as of the date of this Agreement.

ARTICLE 3 - DISMISSAL OF LITIGATION
3.1 Within 5 business days of receiving the first payment, BHG shall file a stipulation of dismissal with prejudice.
3.2 Vertex shall simultaneously withdraw its counterclaims with prejudice.

ARTICLE 4 - CONFIDENTIALITY
4.1 The terms of this Agreement shall remain confidential.
4.2 Neither party shall disclose the settlement amount or terms to any third party except as required by law, regulation, or accounting standards.
4.3 Breach of confidentiality shall entitle the non-breaching party to liquidated damages of $100,000.

ARTICLE 5 - NON-DISPARAGEMENT
5.1 Neither party shall make disparaging remarks about the other party, its officers, directors, or employees.
5.2 Both parties may state that the dispute was "resolved amicably" if asked.

ARTICLE 6 - REPRESENTATIONS
6.1 Each party represents that it has full authority to enter into this Agreement.
6.2 Each party represents that it has not assigned any claims being released.
6.3 Each party acknowledges that it has been advised by legal counsel.

ARTICLE 7 - MISCELLANEOUS
7.1 This Agreement constitutes the entire agreement between the parties regarding the settlement.
7.2 Governed by the laws of the State of New York.
7.3 Any disputes arising from this Agreement shall be resolved by binding arbitration in New York City.

Executed as of April 5, 2024.

Beta Holdings Group, Inc.
By: Margaret Thompson, CEO
Witness: John Callahan, General Counsel

Vertex Supply Chain Corp.
By: Lisa Fernandez, President
Witness: Mark Sullivan, Outside Counsel
""",
}

def generate_files():
    for client_id, docs in [("4", client1_docs), ("5", client2_docs)]:
        client_dir = os.path.join(UPLOAD_DIR, client_id)
        os.makedirs(client_dir, exist_ok=True)
        for filename, content in docs.items():
            filepath = os.path.join(client_dir, filename)
            with open(filepath, "w") as f:
                f.write(content.strip())
            print(f"✓ Created {filepath}")

    print(f"\nGenerated {len(client1_docs)} docs for Client Alpha (id=4)")
    print(f"Generated {len(client2_docs)} docs for Client Beta (id=5)")
    print("\nUpload these via the attorney portal at http://localhost:3000")

if __name__ == "__main__":
    generate_files()
