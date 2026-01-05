import React, { createContext, useContext, useState } from 'react';

const SearchContext = createContext();

export const useSearch = () => {
    const context = useContext(SearchContext);
    if (!context) {
        throw new Error('useSearch must be used within a SearchProvider');
    }
    return context;
};

export const SearchProvider = ({ children }) => {
    const [searchState, setSearchState] = useState({
        books: [],
        query: '',
        hasSearched: false,
        loading: false,
        error: ''
    });

    const updateSearchResults = (newState) => {
        setSearchState(prev => ({ ...prev, ...newState }));
    };

    const clearSearch = () => {
        setSearchState({
            books: [],
            query: '',
            hasSearched: false,
            loading: false,
            error: ''
        });
    };

    return (
        <SearchContext.Provider value={{
            searchState,
            updateSearchResults,
            clearSearch
        }}>
            {children}
        </SearchContext.Provider>
    );
};