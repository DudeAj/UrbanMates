# AddFlat Component

A React component for adding flat sharing requirements with form validation using React Hook Form and Yup.

## Features

- Form validation with Yup schema
- Responsive layout
- Custom form controls (Input, Radio, Textarea, MultiSelect)
- Toast notifications for form submission feedback
- Error handling and display

## Props

This component doesn't accept any props. It manages its own state using React Hook Form.

## Form Fields

1. **Location** (Required)
   - Text input for entering the location

2. **Looking For** (Required)
   - Radio button selection: Shared, Single, or Any

3. **Approx Rent** (Required)
   - Number input for rent amount
   - Validates that the input is a valid number

4. **Occupancy** (Required)
   - Radio button selection: Male, Female, or Any

5. **Highlights** (Required, at least one)
   - Multi-select component for property highlights
   - Options include: Working full time, College student, etc.

6. **PG Interest** (Required)
   - Radio button selection: Yes or No

7. **Team Interest** (Required)
   - Radio button selection: Yes or No

8. **Mobile Visibility** (Required)
   - Radio button selection: Make mobile public or keep private

9. **Description** (Required)
   - Textarea for additional details about the requirement

## Validation Rules

- All fields are required
- Rent must be a valid number
- At least one highlight must be selected

## Dependencies

- react-hook-form
- @hookform/resolvers
- yup
- react-hot-toast
- Various UI components (Input, Radio, Textarea, MultiSelect)

## Usage

```tsx
import AddFlat from '@/components/layout/AddFlat';

// In your component
const MyComponent = () => {
  return (
    <div>
      <h1>Add Your Requirement</h1>
      <AddFlat />
    </div>
  );
};
```

## Styling

The component uses Tailwind CSS for styling. Customize the styles by modifying the className props on the components.
