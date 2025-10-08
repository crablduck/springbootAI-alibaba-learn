import React from 'react';
import { styled } from 'styled-components';

interface HeaderProps {
  onAddPhotos: () => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  isElectron: boolean;
}

const HeaderContainer = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 2rem;
  background-color: ${props => props.theme.colors.surface};
  border-bottom: 1px solid ${props => props.theme.colors.border};
  box-shadow: ${props => props.theme.shadows.sm};
`;

const Logo = styled.h1`
  font-size: 1.5rem;
  font-weight: 700;
  color: ${props => props.theme.colors.primary};
  margin: 0;
`;

const SearchContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const SearchInput = styled.input`
  padding: 0.5rem 1rem;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: 0.875rem;
  width: 300px;
  outline: none;
  transition: border-color 0.2s ease;

  &:focus {
    border-color: ${props => props.theme.colors.primary};
  }
`;

const AddButton = styled.button`
  padding: 0.5rem 1rem;
  background-color: ${props => props.theme.colors.primary};
  color: white;
  border: none;
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: #1d4ed8;
  }

  &:active {
    transform: translateY(1px);
  }
`;

const Header: React.FC<HeaderProps> = ({
  onAddPhotos,
  searchTerm,
  onSearchChange,
  isElectron,
}) => {
  return (
    <HeaderContainer>
      <Logo>📸 照片管理器</Logo>
      <SearchContainer>
        <SearchInput
          type="text"
          placeholder="搜索照片..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        {isElectron && (
          <AddButton onClick={onAddPhotos}>
            ➕ 添加照片
          </AddButton>
        )}
      </SearchContainer>
    </HeaderContainer>
  );
};

export default Header;