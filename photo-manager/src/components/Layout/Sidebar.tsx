import React from 'react';
import { Album } from '../../types';
import { styled } from 'styled-components';

interface SidebarProps {
  albums: Album[];
  selectedAlbumId: string | null;
  onAlbumSelect: (albumId: string) => void;
}

const SidebarContainer = styled.aside`
  width: 250px;
  background-color: ${props => props.theme.colors.surface};
  border-right: 1px solid ${props => props.theme.colors.border};
  overflow-y: auto;
  display: flex;
  flex-direction: column;
`;

const SidebarHeader = styled.div`
  padding: 1rem;
  border-bottom: 1px solid ${props => props.theme.colors.border};
`;

const SidebarTitle = styled.h2`
  font-size: 1rem;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0;
`;

const AlbumList = styled.div`
  flex: 1;
  padding: 0.5rem;
`;

const AlbumItem = styled.div<{ isSelected: boolean }>`
  padding: 0.75rem 1rem;
  margin-bottom: 0.25rem;
  border-radius: ${props => props.theme.borderRadius.md};
  cursor: pointer;
  transition: background-color 0.2s ease;
  background-color: ${props =>
    props.isSelected ? props.theme.colors.primary + '10' : 'transparent'};

  &:hover {
    background-color: ${props =>
      props.isSelected
        ? props.theme.colors.primary + '20'
        : props.theme.colors.background};
  }
`;

const AlbumName = styled.div`
  font-weight: 500;
  color: ${props => props.theme.colors.text};
  margin-bottom: 0.25rem;
`;

const AlbumInfo = styled.div`
  font-size: 0.75rem;
  color: ${props => props.theme.colors.textSecondary};
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const AlbumCount = styled.span`
  background-color: ${props => props.theme.colors.border};
  color: ${props => props.theme.colors.textSecondary};
  padding: 0.125rem 0.5rem;
  border-radius: ${props => props.theme.borderRadius.sm};
  font-size: 0.625rem;
  font-weight: 500;
`;

const AlbumDate = styled.span`
  font-size: 0.625rem;
  color: ${props => props.theme.colors.textSecondary};
`;

const EmptyState = styled.div`
  padding: 2rem 1rem;
  text-align: center;
  color: ${props => props.theme.colors.textSecondary};
  font-size: 0.875rem;
`;

const Sidebar: React.FC<SidebarProps> = ({
  albums,
  selectedAlbumId,
  onAlbumSelect,
}) => {
  return (
    <SidebarContainer>
      <SidebarHeader>
        <SidebarTitle>相册</SidebarTitle>
      </SidebarHeader>
      <AlbumList>
        {albums.length === 0 ? (
          <EmptyState>
            还没有相册<br />
            点击"添加照片"开始导入
          </EmptyState>
        ) : (
          albums.map((album) => (
            <AlbumItem
              key={album.id}
              isSelected={album.id === selectedAlbumId}
              onClick={() => onAlbumSelect(album.id)}
            >
              <AlbumName>{album.name}</AlbumName>
              <AlbumInfo>
                <AlbumDate>{album.date}</AlbumDate>
                <AlbumCount>{album.photoCount}</AlbumCount>
              </AlbumInfo>
            </AlbumItem>
          ))
        )}
      </AlbumList>
    </SidebarContainer>
  );
};

export default Sidebar;