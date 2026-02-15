# Contributing to AegisNet

Thank you for your interest in contributing to AegisNet! This document provides guidelines for contributing to the project.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/yourusername/aegisnet.git`
3. Create a new branch: `git checkout -b feature/your-feature-name`
4. Make your changes
5. Test thoroughly
6. Commit with clear messages
7. Push to your fork
8. Create a Pull Request

## Code Style

### JavaScript
- Use ES6+ features
- Use async/await for asynchronous operations
- Add comments for complex logic
- Follow existing code structure

### HTML/CSS
- Use semantic HTML5 elements
- Follow BEM naming convention for CSS classes
- Maintain responsive design
- Test on multiple browsers

### Database
- Use parameterized queries (never string concatenation)
- Add proper indexes for performance
- Document schema changes

## Commit Messages

Follow this format:
```
type: brief description

Detailed explanation if needed
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance tasks

Examples:
```
feat: add email notifications for grievances

fix: resolve authentication token expiry issue

docs: update API endpoint documentation
```

## Pull Request Process

1. Update README.md with details of changes if needed
2. Update FEATURES.md if adding new features
3. Ensure all tests pass
4. Request review from maintainers
5. Address review comments
6. Squash commits if requested

## Feature Requests

- Open an issue with the `enhancement` label
- Describe the feature clearly
- Explain the use case
- Provide mockups if applicable

## Bug Reports

Include:
- Clear description of the bug
- Steps to reproduce
- Expected behavior
- Actual behavior
- Screenshots if applicable
- Environment details (OS, browser, Node version)

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers
- Focus on constructive feedback
- Maintain professional communication

## Questions?

Open an issue with the `question` label or reach out to maintainers.

---

Thank you for contributing to AegisNet! 🏔️
