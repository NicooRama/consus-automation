export default {
    testEnvironment: "jsdom",
    transform: {
        "^.+\\.tsx?$": "ts-jest",
        "^.+\\.ts?$": "ts-jest"
    },
    moduleNameMapper: {
        "react-dnd": "react-dnd-cjs",
        "react-dnd-html5-backend": "react-dnd-html5-backend-cjs",
        "dnd-core": "dnd-core-cjs",
        '\\.(gif|ttf|eot|svg|png|jpg|css|less|sass|scss)$': '<rootDir>/test/__mocks__/fileMock.js',
        '^@test/(.*)$': '<rootDir>/test/$1',
    },
    setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
}
