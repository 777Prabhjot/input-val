import React, { useState, useEffect } from "react";

// Main App component that handles routing and state management.
const App = () => {
  // State for routing. 'signUp' and 'welcome' are the routes.
  const [route, setRoute] = useState("signUp");
  // State for managing the wizard step.
  const [step, setStep] = useState(1);
  // State to hold all form data.
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNo: "",
    address: "",
    dob: "",
    gender: "",
  });
  // State for form validation errors.
  const [errors, setErrors] = useState({});
  // State for the background color of the page.
  const [bgColor, setBgColor] = useState("bg-green-400");
  // State to hold the final user data fetched from local storage.
  const [userData, setUserData] = useState(null);
  // State for the new games list.
  const [gamesList, setGamesList] = useState([]);
  // State for the new game input field.
  const [newGame, setNewGame] = useState("");

  // UseEffect to manage background color and local storage data on route change.
  useEffect(() => {
    // Logic for the /welcome route.
    if (route === "welcome") {
      setBgColor("bg-gray-100"); // A neutral background for the welcome page.
      const storedData = localStorage.getItem("userData");
      if (storedData) {
        const parsedData = JSON.parse(storedData);
        setUserData(parsedData);
        // Load games list from local storage if it exists.
        if (parsedData.games) {
          setGamesList(parsedData.games);
        }
      } else {
        // Redirect to sign-up if no data is found.
        setRoute("signUp");
      }
    } else {
      // Logic for the /sign-up route.
      setBgColor(
        step === 1
          ? "bg-green-400"
          : step === 2
          ? "bg-cyan-400"
          : "bg-yellow-400"
      );
    }
  }, [route, step]);

  // A generic function to handle form input changes.
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    if (errors[name]) {
      const newErrors = { ...errors };
      delete newErrors[name];
      setErrors(newErrors);

      if (Object.keys(newErrors).length === 0) {
        setBgColor(
          step === 1
            ? "bg-green-400"
            : step === 2
            ? "bg-cyan-400"
            : "bg-yellow-400"
        );
      }
    }
  };

  // Validation logic for Step 1.
  const validateStep1 = () => {
    const newErrors = {};
    const nameRegex = /^[A-Za-z\s]{0,}$/;
    const emailRegex = /@(?:gmail|outlook)\.com$/;

    if (
      !formData.firstName ||
      formData.firstName.length < 5 ||
      !nameRegex.test(formData.firstName)
    ) {
      newErrors.firstName =
        "First Name is required (min 5 characters, no specials).";
    }
    if (
      formData.lastName &&
      (formData.lastName.length < 2 || !nameRegex.test(formData.lastName))
    ) {
      newErrors.lastName =
        "Last Name must be at least 2 characters with no specials.";
    }
    if (!formData.email || !emailRegex.test(formData.email)) {
      newErrors.email = "Email must have a @gmail.com or @outlook.com domain.";
    }
    setErrors(newErrors);
    setBgColor(
      Object.keys(newErrors).length > 0 ? "bg-red-200" : "bg-green-400"
    );
    return Object.keys(newErrors).length === 0;
  };

  // Validation logic for Step 2.
  const validateStep2 = () => {
    const newErrors = {};
    const phoneRegex = /^[6-9]\d{9}$/;

    if (!formData.phoneNo || !phoneRegex.test(formData.phoneNo)) {
      newErrors.phoneNo = "Please enter a valid Indian 10-digit phone number.";
    }
    if (formData.address && formData.address.length < 30) {
      newErrors.address = "Address must be at least 30 characters long.";
    }
    setErrors(newErrors);
    setBgColor(
      Object.keys(newErrors).length > 0 ? "bg-red-200" : "bg-cyan-400"
    );
    return Object.keys(newErrors).length === 0;
  };

  // Validation logic for Step 3.
  const validateStep3 = () => {
    const newErrors = {};
    const dob = new Date(formData.dob);
    const today = new Date();
    const age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    const dayDiff = today.getDate() - dob.getDate();

    if (
      !formData.dob ||
      age < 23 ||
      (age === 23 && (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)))
    ) {
      newErrors.dob = "You must be 23 years or older.";
    }
    if (!formData.gender) {
      newErrors.gender = "Please select a gender.";
    }
    setErrors(newErrors);
    setBgColor(
      Object.keys(newErrors).length > 0 ? "bg-red-200" : "bg-yellow-400"
    );
    return Object.keys(newErrors).length === 0;
  };

  // Handles moving to the next step.
  const handleNextStep = () => {
    let isValid = false;
    if (step === 1) {
      isValid = validateStep1();
    } else if (step === 2) {
      isValid = validateStep2();
    }
    if (isValid) {
      setStep(step + 1);
      setErrors({});
    }
  };

  // Handles going back a step.
  const handleBackStep = () => {
    setStep(step - 1);
    setErrors({});
    // Reset background color on back.
    if (step === 3) {
      setBgColor("bg-cyan-400");
    } else if (step === 2) {
      setBgColor("bg-green-400");
    }
  };

  // Handles form submission on the final step.
  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateStep3()) {
      localStorage.setItem(
        "userData",
        JSON.stringify({ ...formData, games: gamesList })
      );
      setRoute("welcome");
    }
  };

  // Handles returning to the sign-up page.
  const handleReturn = () => {
    localStorage.clear();
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      phoneNo: "",
      address: "",
      dob: "",
      gender: "",
    });
    setErrors({});
    setStep(1);
    setRoute("signUp");
  };

  // Handles adding a new game to the list.
  const handleAddGame = () => {
    if (newGame.trim() !== "") {
      const updatedGames = [...gamesList, newGame.trim()];
      setGamesList(updatedGames);
      setNewGame("");
      // Update local storage immediately for persistence.
      localStorage.setItem(
        "userData",
        JSON.stringify({ ...userData, games: updatedGames })
      );
    }
  };

  // Handles removing a game from the list.
  const handleRemoveGame = (indexToRemove) => {
    const updatedGames = gamesList.filter(
      (_, index) => index !== indexToRemove
    );
    setGamesList(updatedGames);
    // Update local storage immediately for persistence.
    localStorage.setItem(
      "userData",
      JSON.stringify({ ...userData, games: updatedGames })
    );
  };

  // Render the sign-up wizard UI.
  const renderSignUp = () => (
    <div
      className="flex justify-center items-center h-screen p-4 transition-colors duration-500"
      style={{
        backgroundColor: getComputedStyle(
          document.documentElement
        ).getPropertyValue(`--${bgColor.substring(3)}`),
      }}
    >
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-xl">
        <h2 className="text-3xl font-bold mb-6 text-gray-800 text-center">
          Sign-Up Wizard
        </h2>
        <h3 className="text-xl font-semibold mb-6 text-center text-gray-600">
          Step {step} of 3
        </h3>

        <form onSubmit={handleSubmit}>
          {step === 1 && (
            <>
              <div className="mb-4">
                <label className="block text-gray-700 font-bold mb-2">
                  First Name
                </label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400"
                />
                {errors.firstName && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.firstName}
                  </p>
                )}
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 font-bold mb-2">
                  Last Name
                </label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400"
                />
                {errors.lastName && (
                  <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>
                )}
              </div>
              <div className="mb-6">
                <label className="block text-gray-700 font-bold mb-2">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400"
                />
                {errors.email && (
                  <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                )}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNextStep}
                  disabled={Object.keys(errors).length > 0}
                  className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-full shadow-lg transition duration-300 transform hover:scale-105 disabled:bg-gray-400 disabled:transform-none"
                >
                  Next
                </button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="mb-4">
                <label className="block text-gray-700 font-bold mb-2">
                  Phone No
                </label>
                <input
                  type="tel"
                  name="phoneNo"
                  value={formData.phoneNo}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-400"
                />
                {errors.phoneNo && (
                  <p className="text-red-500 text-sm mt-1">{errors.phoneNo}</p>
                )}
              </div>
              <div className="mb-6">
                <label className="block text-gray-700 font-bold mb-2">
                  Address
                </label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  rows="4"
                  className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-400"
                ></textarea>
                {errors.address && (
                  <p className="text-red-500 text-sm mt-1">{errors.address}</p>
                )}
              </div>
              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={handleBackStep}
                  className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-6 rounded-full shadow-lg transition duration-300 transform hover:scale-105"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleNextStep}
                  disabled={Object.keys(errors).length > 0}
                  className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-6 rounded-full shadow-lg transition duration-300 transform hover:scale-105 disabled:bg-gray-400 disabled:transform-none"
                >
                  Next
                </button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="mb-4">
                <label className="block text-gray-700 font-bold mb-2">
                  Date of Birth
                </label>
                <input
                  type="date"
                  name="dob"
                  value={formData.dob}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
                {errors.dob && (
                  <p className="text-red-500 text-sm mt-1">{errors.dob}</p>
                )}
              </div>
              <div className="mb-6">
                <label className="block text-gray-700 font-bold mb-2">
                  Gender
                </label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400"
                >
                  <option value="">Select...</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Others">Others</option>
                </select>
                {errors.gender && (
                  <p className="text-red-500 text-sm mt-1">{errors.gender}</p>
                )}
              </div>
              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={handleBackStep}
                  className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-6 rounded-full shadow-lg transition duration-300 transform hover:scale-105"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-2 px-6 rounded-full shadow-lg transition duration-300 transform hover:scale-105"
                >
                  Submit
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );

  // Render the welcome page UI.
  const renderWelcome = () => (
    <div className={`flex justify-center items-center h-screen ${route === "welcome" ? 'bg-purple-400' : 'bg-gray-100'} p-4`}>
      {userData ? (
        <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
          <h2 className="text-3xl font-bold mb-6 text-gray-800 text-center">
            Welcome, {userData.firstName}!
          </h2>
          <div className="space-y-4">
            <div className="p-4 border border-gray-200 rounded-lg">
              <p className="text-gray-500 font-semibold text-sm">Full Name</p>
              <p className="text-gray-800 font-bold">
                {userData.firstName} {userData.lastName}
              </p>
            </div>
            <div className="p-4 border border-gray-200 rounded-lg">
              <p className="text-gray-500 font-semibold text-sm">Email</p>
              <p className="text-gray-800 font-bold">{userData.email}</p>
            </div>
            <div className="p-4 border border-gray-200 rounded-lg">
              <p className="text-gray-500 font-semibold text-sm">
                Phone Number
              </p>
              <p className="text-gray-800 font-bold">{userData.phoneNo}</p>
            </div>
            {userData.address && (
              <div className="p-4 border border-gray-200 rounded-lg">
                <p className="text-gray-500 font-semibold text-sm">Address</p>
                <p className="text-gray-800 font-bold">{userData.address}</p>
              </div>
            )}
            <div className="p-4 border border-gray-200 rounded-lg">
              <p className="text-gray-500 font-semibold text-sm">
                Date of Birth
              </p>
              <p className="text-gray-800 font-bold">{userData.dob}</p>
            </div>
            <div className="p-4 border border-gray-200 rounded-lg">
              <p className="text-gray-500 font-semibold text-sm">Gender</p>
              <p className="text-gray-800 font-bold">{userData.gender}</p>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-gray-200">
            <h3 className="text-xl font-bold mb-4 text-gray-800">
              Your Games of Interest
            </h3>
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={newGame}
                onChange={(e) => setNewGame(e.target.value)}
                placeholder="Enter a game title"
                className="flex-1 px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <button
                onClick={handleAddGame}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-full shadow-lg transition duration-300 transform hover:scale-105"
              >
                Add Game
              </button>
            </div>
            {gamesList.length > 0 ? (
              <ul className="list-disc list-inside space-y-2">
                {gamesList.map((game, index) => (
                  <li
                    key={index}
                    className="flex justify-between items-center text-gray-700"
                  >
                    <span className="flex-1">{game}</span>
                    <button
                      onClick={() => handleRemoveGame(index)}
                      className="text-red-500 hover:text-red-700 transition duration-300"
                    >
                      &#x2715;
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500">
                No games added yet. Add some above!
              </p>
            )}
          </div>

          <div className="mt-8 text-center">
            <button
              onClick={handleReturn}
              className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-6 rounded-full shadow-lg transition duration-300 transform hover:scale-105"
            >
              Reroll Character
            </button>
          </div>
        </div>
      ) : (
        <p className="text-center text-gray-600 text-lg">
          Redirecting to sign-up...
        </p>
      )}
    </div>
  );

  return (
    <div
      className={`font-sans ${route === "welcome" ? "bg-purple-100" : bgColor}`}
    >
      {/* Tailwind color variables for dynamic background */}
      <style>{`
        :root {
          --green-400: #00e676;
          --cyan-400: #00e5ff;
          --yellow-400: #ffea00;
          --red-200: #ef9a9a;
          --gray-100: #f3f4f6;
        }

        .h-screen {
          height: 100vh;
        }

      `}</style>
      {route === "signUp" ? renderSignUp() : renderWelcome()}
    </div>
  );
};

export default App;
