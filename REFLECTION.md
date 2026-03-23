# Reflection

The biggest benefits of working on this FuelEU Maritime assignment using an AI tool were:

the amount of time it took me to complete repetitive implementation tasks, and the benefit of the consistent architecture throughout my full stack delivery.

Working on the backend, the AI helped me create quick scaffolding for controllers, services, repositories, and tests; meanwhile I worked on establishing domain rule validations such as computing compliance balances, checking banking restrictions, and defining pooling constraints. Working on the frontend, the AI created UI and adapter code fast; meanwhile I worked on checking whether endpoints behaved correctly, creating correct failure states, and maintaining the hexagonal architecture clean.

I learned most from this experience is that generated AI code will be useful only if you validate each piece of the code. I used type checking, testing, and live API checking to ensure the code I produced was accurate. I discovered several bugs at runtime (e.g., no data was seeded into the database, a prerequisite for baseline data was missing) which could never have been found without the AI generating the initial code.

In general, I found that there were efficiency benefits in three areas:

- Type checked contracts and consistent boilerplate across layers
- Created test skeletons and repetitive assertions
- Generated first pass documentation for rapid refining

At the same time, I found that many architectural and correctness decisions remained in the hands of humans:

- Deciding where to place the boundary between core logic and adapters.
- Deciphering the business rules defined in the assignment and regulations.
- Determining which edge cases should be handled and what types of errors should be displayed to users.

If I had to do this assignment again, I believe there are four things I could have done better:

- Defined all the environment requirements and seed data before integrating UI components.
- Wrote tests for edge cases earlier, specifically for banking and pooling workflows.
- Added CI checks (lint, test, build) early (both frontend and backend).
- Added OpenAPI generation to keep API documentation and implementation synchronized.

As a whole, the AI made the implementation of this project faster; however, quality came from discipline in software engineering including clear architecture, explicit tests, and validation of the runtime behavior of the software.
