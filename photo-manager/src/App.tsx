import React, { useState, useEffect } from 'react';
import { useAlbums } from './hooks/useAlbums';
import { usePhotos } from './hooks/usePhotos';
import Header from './components/Layout/Header';
import Sidebar from './components/Layout/Sidebar';
import MainContent from './components/Layout/MainContent';
import { styled } from 'styled-components';

const AppContainer = styled.div`
  display: flex;
  flex-direction: column;
  width: 100vw;
  height: 100vh;
  background-color: ${props => props.theme.colors.background};
`;

const MainLayout = styled.div`
  display: flex;
  flex: 1;
  overflow: hidden;
`;

function App() {
  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isElectron, setIsElectron] = useState(false);

  const { albums, loading: albumsLoading, error: albumsError } = useAlbums();
  const { photos, loading: photosLoading, error: photosError } = usePhotos(selectedAlbumId);

  useEffect(() => {
    // 检查是否在Electron环境中
    setIsElectron(window.require !== undefined);
  }, []);

  const handleAddPhotos = async () => {
    if (isElectron) {
      try {
        const { ipcRenderer } = window.require('electron');
        const result = await ipcRenderer.invoke('open-directory-dialog');
        if (result) {
          console.log('Selected directory:', result);
          // TODO: 实现照片导入逻辑
        }
      } catch (error) {
        console.error('Failed to open directory dialog:', error);
      }
    }
  };

  const handleAlbumSelect = (albumId: string) => {
    setSelectedAlbumId(albumId);
  };

  const filteredPhotos = photos.filter(photo =>
    photo.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (albumsLoading) {
    return <div>Loading...</div>;
  }

  if (albumsError) {
    return <div>Error: {albumsError}</div>;
  }

  return (
    <AppContainer>
      <Header
        onAddPhotos={handleAddPhotos}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        isElectron={isElectron}
      />
      <MainLayout>
        <Sidebar
          albums={albums}
          selectedAlbumId={selectedAlbumId}
          onAlbumSelect={handleAlbumSelect}
        />
        <MainContent
          photos={filteredPhotos}
          loading={photosLoading}
          error={photosError}
          selectedAlbum={albums.find(album => album.id === selectedAlbumId)}
        />
      </MainLayout>
    </AppContainer>
  );
}

export default App;