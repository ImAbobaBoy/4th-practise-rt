import { useEffect, useMemo, useState } from "react";
import { ethers } from "ethers";

const contractAddress = "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238";

const abi = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address account) view returns (uint256)"
];

function SepoliaTokenReader({ provider }) {
  const [tokenName, setTokenName] = useState("");
  const [tokenSymbol, setTokenSymbol] = useState("");
  const [tokenDecimals, setTokenDecimals] = useState(0);
  const [tokenTotalSupply, setTokenTotalSupply] = useState("0");
  const [walletAddress, setWalletAddress] = useState("");
  const [walletBalance, setWalletBalance] = useState("0");
  const [errorText, setErrorText] = useState("");

  const contract = useMemo(() => {
    return new ethers.Contract(contractAddress, abi, provider);
  }, [provider]);

  useEffect(() => {
    async function loadTokenData() {
      try {
        const name = await contract.name();
        const symbol = await contract.symbol();
        const decimals = await contract.decimals();
        const totalSupply = await contract.totalSupply();

        setTokenName(name);
        setTokenSymbol(symbol);
        setTokenDecimals(Number(decimals));
        setTokenTotalSupply(ethers.formatUnits(totalSupply, decimals));
        setErrorText("");
      } catch (err) {
        console.error(err);
        setErrorText("Не удалось загрузить данные токена.");
      }
    }

    loadTokenData();
  }, [contract]);

  async function handleAddressChange(evt) {
    const value = evt.target.value;

    setWalletAddress(value);

    if (!value) {
      setWalletBalance("0");
      setErrorText("");
      return;
    }

    try {
      const balance = await contract.balanceOf(value);
      setWalletBalance(ethers.formatUnits(balance, tokenDecimals || 6));
      setErrorText("");
    } catch (err) {
      console.error(err);
      setWalletBalance("0");
      setErrorText("Не удалось получить баланс по указанному адресу.");
    }
  }

  return (
    <div className="container">
      <h1>Sepolia Token Reader</h1>

      <div className="balance">Name: {tokenName}</div>
      <div className="balance">Symbol: {tokenSymbol}</div>
      <div className="balance">Decimals: {tokenDecimals}</div>
      <div className="balance">Total Supply: {tokenTotalSupply}</div>

      <label>
        Address:
        <input
          placeholder="Введите адрес кошелька"
          value={walletAddress}
          onChange={handleAddressChange}
        />
      </label>

      <div className="balance">
        Balance: {walletBalance} {tokenSymbol}
      </div>

      {errorText && (
        <div className="error">
          {errorText}
        </div>
      )}
    </div>
  );
}

export default SepoliaTokenReader;