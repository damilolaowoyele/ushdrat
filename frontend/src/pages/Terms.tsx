import React from "react";

const TermsAndConditions = () => {
  return (
    <div className="max-w-4xl mx-auto px-6 py-10 text-gray-800">
      <h1 className="text-4xl font-bold mb-4 border-b pb-2 text-blue-900">
        Terms and Conditions
      </h1>

      <p className="mt-6">
        These Terms and Conditions ("<strong>Terms</strong>") govern your use of the Arikv web application ("<strong>Arikv</strong>" or the "<strong>Service</strong>"), operated by <strong>X-CDi LLC</strong> ("<strong>X-CDi</strong>", "<strong>we</strong>", "<strong>us</strong>", or "<strong>our</strong>"). By using Arikv, you agree to these Terms. If you do not agree, please do not use our Service.
      </p>

      {[
        {
          title: "1. Eligibility",
          content: "You must be at least 18 years old or the age of majority in your jurisdiction to use Arikv."
        },
        {
          title: "2. Description of Service",
          content: "Arikv provides access to data via APIs, dashboards, and other tools. The data may include public, licensed, and proprietary datasets provided for informational and business purposes."
        },
        {
          title: "3. Account Registration",
          content: "You may need to register an account to access certain features. You are responsible for maintaining the confidentiality of your login credentials and all activities under your account."
        },
        {
          title: "4. Acceptable Use",
          content: (
            <ul className="list-disc ml-6">
              <li>Using Arikv to develop a competing service</li>
              <li>Attempting to reverse engineer or hack the platform</li>
              <li>Violating any applicable laws</li>
            </ul>
          )
        },
        {
          title: "5. Data Usage and Intellectual Property",
          content: "You are granted a limited, non-exclusive, non-transferable license to use data accessed through Arikv for internal use only. All rights not expressly granted are reserved by X-CDi or its licensors."
        },
        {
          title: "6. Fees and Payments",
          content: "Certain features require a paid subscription. Fees and terms will be clearly outlined at the time of subscription. Failure to pay may result in account suspension or termination."
        },
        {
          title: "7. Privacy",
          content: <>Your use of the Service is also governed by our <a href="#" className="text-blue-600 underline">Privacy Policy</a>, which outlines how we handle your data.</>
        },
        {
          title: "8. Service Availability",
          content: "We strive to keep Arikv operational but cannot guarantee uninterrupted access. Downtime may occur due to maintenance, updates, or unforeseen events."
        },
        {
          title: "9. Termination",
          content: "We may suspend or terminate your access to the Service at any time, with or without cause. Upon termination, your rights to use the Service will cease immediately."
        },
        {
          title: "10. Warranties Disclaimer",
          content: "Arikv is provided 'as is' and 'as available.' X-CDi makes no warranties, express or implied, including warranties of merchantability or fitness for a particular purpose."
        },
        {
          title: "11. Limitation of Liability",
          content: "To the fullest extent permitted by law, X-CDi shall not be liable for any indirect or consequential damages arising from your use of the Service."
        },
        {
          title: "12. Indemnification",
          content: "You agree to indemnify and hold X-CDi harmless from any claims, damages, or losses related to your use of the Service or breach of these Terms."
        },
        {
          title: "13. Changes to Terms",
          content: "We may modify these Terms at any time. Updates will be posted here and are effective upon publication. Continued use of Arikv means you accept the revised Terms."
        },
        {
          title: "14. Governing Law",
          content: "These Terms are governed by the laws of the State of [Insert State]. Legal disputes must be resolved in the courts of [Insert County, State]."
        },
        {
          title: "15. Contact Us",
          content: (
            <div>
              If you have any questions about these Terms, please contact us:
              <br /><br />
              <strong>X-CDi LLC</strong><br />

          

            </div>
          )
        }
      ].map((section, index) => (
        <div key={index} className="mt-8">
          <h2 className="text-xl font-semibold text-gray-900">{section.title}</h2>
          <div className="mt-2 text-gray-700">{section.content}</div>
        </div>
      ))}
    </div>
  );
};

export default TermsAndConditions;