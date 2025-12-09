import { useNavigate } from 'react-router-dom';

export const Icon = () => {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate('/')}
      className="cursor-pointer w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center"
    >
      <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none">
        <path
          d="M12 2L2 7L12 12L22 7L12 2Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M2 17L12 22L22 17"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M2 12L12 17L22 12"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
