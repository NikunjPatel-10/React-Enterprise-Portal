// src/components/LocationSelector/LocationSelector.tsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';

interface LocationSelectorProps {
  onCountryChange?: (country: string) => void;
  onStateChange?: (state: string) => void;
  onCityChange?: (city: string) => void;
  selectedCountry?: string;
  selectedState?: string;
  selectedCity?: string;
}

const LocationSelector: React.FC<LocationSelectorProps> = ({
  onCountryChange,
  onStateChange,
  onCityChange,
  selectedCountry,
  selectedState,
  selectedCity,
}) => {
  // States for the dropdown options
  const [countries, setCountries] = useState<Array<{ code: string; name: string }>>([]);
  const [states, setStates] = useState<Array<{ code: string; name: string }>>([]);
  const [cities, setCities] = useState<Array<{ id: string; name: string }>>([]);
  
  // Loading states
  const [loadingCountries, setLoadingCountries] = useState(false);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);

  // Fetch countries on component mount
  useEffect(() => {
    const fetchCountries = async () => {
      setLoadingCountries(true);
      try {
        const response = await axios.get('https://restcountries.com/v3.1/all');
        const formattedCountries = response.data.map((country: any) => ({
          code: country.cca2,
          name: country.name.common
        })).sort((a: any, b: any) => a.name.localeCompare(b.name));
        
        setCountries(formattedCountries);
      } catch (error) {
        console.error('Failed to fetch countries:', error);
      } finally {
        setLoadingCountries(false);
      }
    };

    fetchCountries();
  }, []);

  // Fetch states when country changes
  useEffect(() => {
    if (!selectedCountry) {
      setStates([]);
      return;
    }

    const fetchStates = async () => {
      setLoadingStates(true);
      try {
        // Replace with your actual API endpoint for states
        const response = await axios.get(`https://example.com/api/states?country=${selectedCountry}`);
        setStates(response.data);
      } catch (error) {
        console.error('Failed to fetch states:', error);
      } finally {
        setLoadingStates(false);
      }
    };

    fetchStates();
  }, [selectedCountry]);

  // Fetch cities when state changes
  useEffect(() => {
    if (!selectedState) {
      setCities([]);
      return;
    }

    const fetchCities = async () => {
      setLoadingCities(true);
      try {
        // Replace with your actual API endpoint for cities
        const response = await axios.get(`https://example.com/api/cities?state=${selectedState}`);
        setCities(response.data);
      } catch (error) {
        console.error('Failed to fetch cities:', error);
      } finally {
        setLoadingCities(false);
      }
    };

    fetchCities();
  }, [selectedState]);

  return (
    <div className="location-selector">
      <FormControl fullWidth sx={{ mb: 2 }}>
        <InputLabel id="country-label">Country</InputLabel>
        <Select
          labelId="country-label"
          value={selectedCountry || ''}
          label="Country"
          onChange={(e) => onCountryChange && onCountryChange(e.target.value)}
          disabled={loadingCountries}
        >
          {countries.map((country) => (
            <MenuItem key={country.code} value={country.code}>
              {country.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <FormControl fullWidth sx={{ mb: 2 }}>
        <InputLabel id="state-label">State/Province</InputLabel>
        <Select
          labelId="state-label"
          value={selectedState || ''}
          label="State/Province"
          onChange={(e) => onStateChange && onStateChange(e.target.value)}
          disabled={!selectedCountry || loadingStates}
        >
          {states.map((state) => (
            <MenuItem key={state.code} value={state.code}>
              {state.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <FormControl fullWidth>
        <InputLabel id="city-label">City</InputLabel>
        <Select
          labelId="city-label"
          value={selectedCity || ''}
          label="City"
          onChange={(e) => onCityChange && onCityChange(e.target.value)}
          disabled={!selectedState || loadingCities}
        >
          {cities.map((city) => (
            <MenuItem key={city.id} value={city.id}>
              {city.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </div>
  );
};

export default LocationSelector;