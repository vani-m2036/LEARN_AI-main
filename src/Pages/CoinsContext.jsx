import React, { createContext, useContext, useState } from 'react';

// 1. Create the CoinsContext to manage coin state
const CoinsContext = createContext();

// 2. Create a custom hook to access the coin state from context
export const useCoins = () => {
  const context = useContext(CoinsContext);
  if (!context) {
    throw new Error("useCoins must be used within a CoinProvider");
  }
  return context;
};

// 3. Create the CoinProvider component to manage the coin state
export const CoinProvider = ({ children }) => {
  const [coins, setCoins] = useState(100); // Initial coins set to 100

  // Dummy purchase function to increase coin balance
  const purchaseCoins = (amount) => {
    setCoins((prevCoins) => prevCoins + amount);
  };

  return (
    <CoinsContext.Provider value={{ coins, setCoins, purchaseCoins }}>
      {children}
    </CoinsContext.Provider>
  );
};

// 4. Component to display coins and allow the user to purchase more
const CoinShop = () => {
  const { coins, purchaseCoins } = useCoins();

  // Inline styles for the app
  const appStyle = {
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
    width: '400px',
    padding: '20px',
    fontFamily: 'Arial, sans-serif',
  };

  const headerStyle = {
    textAlign: 'center',
  };

  const coinBalanceStyle = {
    margin: '20px 0',
    textAlign: 'center',
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: '#2c3e50',
  };

  const purchaseOptionsStyle = {
    margin: '20px 0',
  };

  const purchaseButtonsStyle = {
    display: 'flex',
    justifyContent: 'space-between',
  };

  const purchaseBtnStyle = {
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    padding: '10px 20px',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease',
  };

  const purchaseBtnHoverStyle = {
    backgroundColor: '#2980b9',
  };

  const footerStyle = {
    textAlign: 'center',
    marginTop: '30px',
    fontSize: '0.9rem',
    color: '#7f8c8d',
  };

  // Inline style for centering the content on the page
  const pageStyle = {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh', // Full viewport height
    backgroundColor: '#f7f7f7',
  };

  return (
    <div style={pageStyle}>
      <div style={appStyle}>
        <header style={headerStyle}>
          <h1>Welcome to the Coin Shop!</h1>
        </header>

        <section style={coinBalanceStyle}>
          <h2>Your Coins: {coins}</h2>
        </section>

        <section style={purchaseOptionsStyle}>
          <h3>Purchase More Coins</h3>
          <div style={purchaseButtonsStyle}>
            <button
              onClick={() => purchaseCoins(10)}
              style={purchaseBtnStyle}
              onMouseOver={(e) => e.target.style.backgroundColor = purchaseBtnHoverStyle.backgroundColor}
              onMouseOut={(e) => e.target.style.backgroundColor = '#3498db'}
            >
              Buy 10 Coins - $1
            </button>
            <button
              onClick={() => purchaseCoins(50)}
              style={purchaseBtnStyle}
              onMouseOver={(e) => e.target.style.backgroundColor = purchaseBtnHoverStyle.backgroundColor}
              onMouseOut={(e) => e.target.style.backgroundColor = '#3498db'}
            >
              Buy 50 Coins - $4
            </button>
            <button
              onClick={() => purchaseCoins(100)}
              style={purchaseBtnStyle}
              onMouseOver={(e) => e.target.style.backgroundColor = purchaseBtnHoverStyle.backgroundColor}
              onMouseOut={(e) => e.target.style.backgroundColor = '#3498db'}
            >
              Buy 100 Coins - $8
            </button>
          </div>
        </section>

        <footer style={footerStyle}>
          <p>Enjoy your coins and shop wisely!</p>
        </footer>
      </div>
    </div>
  );
};

export default CoinShop;
