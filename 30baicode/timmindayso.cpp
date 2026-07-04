#include <iostream>

using namespace std;

int main()
{
	int n;
	cout << "N = ";
	cin >> n;
	float numbers[n];
	for (int i = 0; i <= n-1;i++)
	{
		cout << "a[" << i << "] = ";cin >> numbers[i];
	}
	float min = numbers[0];
	for (int i = 0; i <= n-1;i++)
	{
		if(min>numbers[i]) min = numbers[i];
	}
	cout << "Gia tri nho nhat trong A: " << min;
	return 0;
}
