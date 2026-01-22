import React from "react";

const TermsAndConditions = () => {
  return (
    <div className="px-4 md:px-48 py-10">
      <div className="mx-auto p-2 md:p-6 text-gray-800">
        <h1 className="text-3xl font-bold mb-2">
          Terms and Conditions – FlatshareKaro
        </h1>
        <p className="text-sm text-gray-500 mt-6">Last updated: 16 Apr 2025</p>
        <p className="mb-6">
          FlatshareKaro is committed to protecting your privacy. This policy
          explains how we collect, use, and protect your personal data when you
          use our website, app, or services. By accessing FlatshareKaro, you
          agree to the practices outlined below.
        </p>
        {/* Section 1 */}
        <h2 className="text-xl font-semibold mb-2">
          🔐 Information We Collect
        </h2>
        <p className="mb-2">
          We may collect the following types of information when you use
          FlatshareKaro:
        </p>
        <ul className="list-disc pl-6 mb-2 space-y-1">
          <li>
            <strong>Personal Details:</strong> Name, email address, phone
            number, gender, age, and profile picture.
          </li>
          <li>
            <strong>Location Data:</strong> To help match you with relevant
            flatmates and listings.
          </li>
          <li>
            <strong>Social Media Info:</strong> If you sign in via Facebook, we
            may access your public profile, friend list, and other permissions
            you've approved.
          </li>
          <li>
            <strong>User Activity:</strong> Messages, preferences, and listings
            you post on the platform.
          </li>
        </ul>
        <p>
          {" "}
          We only collect information that is necessary to provide our services
          and improve user experience.
        </p>
        {/* Section 2 */}
        <h2 className="text-xl font-semibold mb-2 mt-6">👥 Your Rights</h2>
        <p className="mb-2">
          You have full control over your personal data. At any time, you can:
        </p>

        <ul className="list-disc pl-6 mb-2 space-y-1">
          <li>Request access to the data we hold about you</li>
          <li>Ask for corrections or updates to your information</li>
          <li>Request deletion or anonymization of your data</li>
          <li>Object to data processing for legitimate reasons</li>
        </ul>
        <p className="mb-2">
          To exercise your rights, reach out to us at: supportflatsharekaro.in
        </p>

        {/* Section 3 */}
        <h2 className="text-xl font-semibold mb-2 mt-6"> 🔒 Data Security</h2>
        <p className="mb-2">
          We use industry-standard security practices to protect your
          information. While we strive to use secure systems, please note that
          no method of internet transmission is 100% secure
        </p>

        {/* Section 4 */}

        <h2 className="text-xl font-semibold mb-2 mt-6">
          🚫 Children’s Privacy
        </h2>
        <p className="mb-2">
          FlatshareKaro is not intended for individuals under 13 years of age.
          We do not knowingly collect personal information from children. If we
          become aware that a child under 13 has provided us with data, we will
          delete it immediately
        </p>

        {/* Section 5 */}
        <h2 className="text-xl font-semibold mb-2 pt-6">
          💳 Subscriptions & Payments
        </h2>
        <p className="mb-2">
          FlatshareKaro may offer subscription services. Example:
        </p>
        <ul className="list-disc pl-6 mb-6 space-y-1">
          <li>₹499/month with automatic renewal</li>
          <li>Charges will be applied via your app store account</li>
          <li>
            You can cancel or modify auto-renew anytime through your
            Apple/Google Play account settings
          </li>
        </ul>

        {/* Section 6 */}
        <h2 className="text-xl font-semibold mb-2 mt-6">
          📝 User Posts & Listings
        </h2>
        <p className="mb-2">
          Users can share listings, requirements, and communicate via messages.
          FlatshareKaro does not verify every post and is not liable for any
          inaccuracies or damages arising from user-generated content. We
          reserve the right to remove any content that violates our terms. 📄
          Rental Agreement Disclaimer
        </p>
        <p>
          We provide rental agreement templates for general guidance.
          FlatshareKaro is not responsible for legal enforcement or
          notarization. Users are encouraged to seek independent legal advice
          and arrange notarization where necessary.
        </p>

        {/* Section 7 */}
        <h2 className="text-xl font-semibold mb-2 mt-6">
          {" "}
          🔁 Zero Deposit & Third-Party Services
        </h2>

        <p className="mb-2">
          FlatshareKaro partners with third-party services like Equaro
          Guarantees for offerings such as Zero Deposit. We may share your
          contact details to help facilitate these services. However, we do not
          endorse or guarantee third-party offerings. Please verify all details
          independently before proceeding.
        </p>

        <h2 className="text-xl font-semibold mb-2 mt-6">📞 Contact Us</h2>
        <p>Have questions or need support?</p>
        <p>Email us at: suport@flatsharekaro.in</p>
        <p>
          Visit: <a className="underline text-[#7A5CE0]" href="www.flatsharekaro.com">www.flatsharekaro.com</a>
        </p>
      </div>
    </div>
  );
};

export default TermsAndConditions;
