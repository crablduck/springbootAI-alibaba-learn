import React from 'react';
import { Photo, Album } from '../../types';
import { styled } from 'styled-components';

interface MainContentProps {
  photos: Photo[];
  loading: boolean;
  error: string | null;
  selectedAlbum?: Album;
}

const MainContentContainer = styled.main`
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

const ContentHeader = styled.div`
  padding: 1rem 2rem;
  border-bottom: 1px solid ${props => props.theme.colors.border};
  background-color: ${props => props.theme.colors.surface};
`;

const AlbumTitle = styled.h2`
  font-size: 1.25rem;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0;
`;

const PhotoGrid = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1rem;
  align-content: start;
`;

const PhotoItem = styled.div`
  aspect-ratio: 1;
  border-radius: ${props => props.theme.borderRadius.md};
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  background-color: ${props => props.theme.colors.border};

  &:hover {
    transform: scale(1.05);
    box-shadow: ${props => props.theme.shadows.lg};
  }
`;

const PhotoImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const PhotoPlaceholder = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: ${props => props.theme.colors.border};
  color: ${props => props.theme.colors.textSecondary};
  font-size: 3rem;
`;

const LoadingSpinner = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: 1.125rem;
  color: ${props => props.theme.colors.textSecondary};
`;

const ErrorMessage = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: 1.125rem;
  color: #ef4444;
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: ${props => props.theme.colors.textSecondary};
  text-align: center;
`;

const EmptyIcon = styled.div`
  font-size: 4rem;
  margin-bottom: 1rem;
  opacity: 0.5;
`;

const EmptyText = styled.div`
  font-size: 1.125rem;
  margin-bottom: 0.5rem;
`;

const EmptySubtext = styled.div`
  font-size: 0.875rem;
  opacity: 0.7;
`;

const MainContent: React.FC<MainContentProps> = ({
  photos,
  loading,
  error,
  selectedAlbum,
}) => {
  if (loading) {
    return (
      <MainContentContainer>
        <LoadingSpinner>
          <div>⏳ 加载中...</div>
        </LoadingSpinner>
      </MainContentContainer>
    );
  }

  if (error) {
    return (
      <MainContentContainer>
        <ErrorMessage>
          <div>❌ 加载失败: {error}</div>
        </ErrorMessage>
      </MainContentContainer>
    );
  }

  if (!selectedAlbum) {
    return (
      <MainContentContainer>
        <EmptyState>
          <EmptyIcon>📷</EmptyIcon>
          <EmptyText>选择一个相册</EmptyText>
          <EmptySubtext>从左侧相册列表中选择要查看的照片</EmptySubtext>
        </EmptyState>
      </MainContentContainer>
    );
  }

  if (photos.length === 0) {
    return (
      <MainContentContainer>
        <ContentHeader>
          <AlbumTitle>{selectedAlbum.name}</AlbumTitle>
        </ContentHeader>
        <EmptyState>
          <EmptyIcon>🖼️</EmptyIcon>
          <EmptyText>暂无照片</EmptyText>
          <EmptySubtext>点击"添加照片"导入照片到这个相册</EmptySubtext>
        </EmptyState>
      </MainContentContainer>
    );
  }

  return (
    <MainContentContainer>
      <ContentHeader>
        <AlbumTitle>{selectedAlbum.name}</AlbumTitle>
      </ContentHeader>
      <PhotoGrid>
        {photos.map((photo) => (
          <PhotoItem key={photo.id} title={photo.name}>
            {photo.thumbnail ? (
              <PhotoImage
                src={photo.thumbnail}
                alt={photo.name}
                loading="lazy"
              />
            ) : (
              <PhotoPlaceholder>🖼️</PhotoPlaceholder>
            )}
          </PhotoItem>
        ))}
      </PhotoGrid>
    </MainContentContainer>
  );
};

export default MainContent;