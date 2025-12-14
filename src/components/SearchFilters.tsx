import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, SlidersHorizontal, X } from 'lucide-react';

const CATEGORIES = ['All', 'Chocolate', 'Candy', 'Gummy', 'Caramel', 'Mint', 'Cookie', 'Cake'];

interface SearchFiltersProps {
  onSearch: (query: string, category?: string, minPrice?: number, maxPrice?: number) => void;
}

const SearchFilters: React.FC<SearchFiltersProps> = ({ onSearch }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const handleSearch = () => {
    onSearch(
      query,
      category === 'all' ? undefined : category,
      minPrice ? parseFloat(minPrice) : undefined,
      maxPrice ? parseFloat(maxPrice) : undefined
    );
  };

  const handleClear = () => {
    setQuery('');
    setCategory('all');
    setMinPrice('');
    setMaxPrice('');
    onSearch('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="space-y-4">
      {/* Main search bar */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search sweets..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            className="pl-12 h-12"
          />
        </div>
        <Button onClick={handleSearch} variant="candy" size="lg">
          Search
        </Button>
        <Button
          variant="outline"
          size="lg"
          onClick={() => setShowFilters(!showFilters)}
          className="gap-2"
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters
        </Button>
      </div>

      {/* Expanded filters */}
      {showFilters && (
        <div className="flex flex-wrap gap-4 p-4 bg-secondary/50 rounded-2xl animate-fade-in">
          <div className="flex-1 min-w-[150px]">
            <label className="text-sm font-medium text-muted-foreground mb-2 block">
              Category
            </label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger>
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat.toLowerCase()}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="w-32">
            <label className="text-sm font-medium text-muted-foreground mb-2 block">
              Min Price (₹)
            </label>
            <Input
              type="number"
              min="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="0"
            />
          </div>

          <div className="w-32">
            <label className="text-sm font-medium text-muted-foreground mb-2 block">
              Max Price (₹)
            </label>
            <Input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="1000"
            />
          </div>

          <div className="flex items-end">
            <Button variant="ghost" onClick={handleClear} className="gap-2">
              <X className="w-4 h-4" />
              Clear
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchFilters;
