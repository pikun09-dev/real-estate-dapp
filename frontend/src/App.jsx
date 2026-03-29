import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { ethers } from 'ethers';
import { MARKETPLACE_ABI } from './abi';

const API_URL = import.meta.env.VITE_API_URL;
const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;
const SEPOLIA_CHAIN_ID = '0xaa36a7';

export default function App() {
  const [email, setEmail] = useState('admin@example.com');
  const [password, setPassword] = useState('admin123');
  const [token, setToken] = useState('');
  const [user, setUser] = useState(null);

  const [wallet, setWallet] = useState('');
  const [properties, setProperties] = useState([]);

  const [form, setForm] = useState({
    title: '', description: '', imageUrl: '', location: '', priceEth: ''
  });

  const authHeaders = useMemo(() => ({ headers: { Authorization: `Bearer ${token}` } }), [token]);

  async function login() {
    const res = await axios.post(`${API_URL}/auth/login`, { email, password });
    setToken(res.data.token);
    setUser(res.data.user);
  }

  async function loadProperties() {
    const res = await axios.get(`${API_URL}/properties`);
    setProperties(res.data);
  }

  async function connectWallet() {
    if (!window.ethereum) return alert('MetaMask is required');

    await window.ethereum.request({ method: 'eth_requestAccounts' });
    await window.ethereum.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: SEPOLIA_CHAIN_ID }] });

    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    setWallet(await signer.getAddress());
  }

  async function addProperty() {
    await axios.post(`${API_URL}/properties`, form, authHeaders);

    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const contract = new ethers.Contract(CONTRACT_ADDRESS, MARKETPLACE_ABI, signer);

    const tx = await contract.addProperty(
      form.title,
      form.description,
      form.imageUrl,
      form.location,
      ethers.parseEther(form.priceEth)
    );
    await tx.wait();

    await loadProperties();
    setForm({ title: '', description: '', imageUrl: '', location: '', priceEth: '' });
  }

  async function buyProperty(property) {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const contract = new ethers.Contract(CONTRACT_ADDRESS, MARKETPLACE_ABI, signer);

    const tx = await contract.buyProperty(property.id - 1, {
      value: ethers.parseEther(String(property.priceEth))
    });
    await tx.wait();
    alert('Property purchased successfully on Sepolia.');
  }

  useEffect(() => {
    loadProperties();
  }, []);

  useEffect(() => {
    if (!window.ethereum) return;

    const onAccountsChanged = (accounts) => setWallet(accounts[0] || '');
    const onChainChanged = () => window.location.reload();

    window.ethereum.on('accountsChanged', onAccountsChanged);
    window.ethereum.on('chainChanged', onChainChanged);

    return () => {
      window.ethereum.removeListener('accountsChanged', onAccountsChanged);
      window.ethereum.removeListener('chainChanged', onChainChanged);
    };
  }, []);

  return (
    <div className="page">
      <h1>Real Estate DApp (Sepolia)</h1>

      <section className="card">
        <h2>1) Login</h2>
        <div className="row">
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email" />
          <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="password" type="password" />
          <button onClick={login}>Login</button>
        </div>
        {user && <p>Logged in as {user.email} ({user.role})</p>}
      </section>

      <section className="card">
        <h2>2) Wallet</h2>
        <button onClick={connectWallet}>Connect MetaMask (Sepolia)</button>
        <p>{wallet ? `Connected: ${wallet}` : 'Not connected'}</p>
      </section>

      {user?.role === 'admin' && (
        <section className="card">
          <h2>3) Admin - Add Property</h2>
          <div className="grid">
            {Object.keys(form).map((key) => (
              <input
                key={key}
                value={form[key]}
                onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
                placeholder={key}
              />
            ))}
          </div>
          <button onClick={addProperty}>Add Property (Backend + On-chain)</button>
        </section>
      )}

      <section className="card">
        <h2>4) Explore & Buy</h2>
        <div className="properties">
          {properties.map((p) => (
            <article key={p.id} className="property">
              <img src={p.imageUrl} alt={p.title} />
              <h3>{p.title}</h3>
              <p>{p.description}</p>
              <p><strong>Location:</strong> {p.location}</p>
              <p><strong>Price:</strong> {p.priceEth} ETH (Sepolia)</p>
              <button onClick={() => buyProperty(p)}>Buy</button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
