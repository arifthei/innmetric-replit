import { createRoot } from 'react-dom/client';
import { ProposalApp } from '../src/proposal/ProposalApp';
import '../src/proposal/proposal.css';

createRoot(document.getElementById('root')!).render(<ProposalApp />);
